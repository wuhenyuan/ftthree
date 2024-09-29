import { LinearInterpolant } from 'three';
import { MathTool, BaseUtils, ObjectUtils } from '../../utils';
import CustomDiscreteInterpolant from './interpolants/CustomDiscreteInterpolant';
import ColorLinearInterpolant from './interpolants/ColorLinearInterpolant';

const PropertyMapping = {
  'position.x': 'px',
  'position.y': 'py',
  'position.z': 'pz',
  'rotation.x': 'rx',
  'rotation.y': 'ry',
  'rotation.z': 'rz',
  'scale.x': 'sx',
  'scale.y': 'sy',
  'scale.z': 'sz',
  'target.x': 'tx',
  'target.y': 'ty',
  'target.z': 'tz',
};

// 关键帧轨迹
export default class KeyframeTrack {
  /**
   * @description 创建关键帧轨迹信息
   * @param {string} targetId - 目标对象id
   * @param {string} trackId - 关键帧轨迹唯一标识
   * @param {string} property - 关键帧操作属性
   * @param {Array} values - 关键帧信息
   * @param {string} type - 时间线类型
   * @param {object} owner - KeyframeAnimation
   */
  constructor(targetId, trackId, property, values = [], type = 'linear', owner) {
    this.enabled = true;

    this.id = trackId || MathTool.generateUUID();

    this.owner = owner;

    this.property = property;

    this._properties = this._getProperties(property);

    this.target = this.owner.owner.app.getObjectById(targetId) || {};
    this.propertyObject = this._getPropertyObject();
    this.propertyName = this._properties[this._properties.length - 1];

    // 当前值
    this._currValue = 0;
    // 数据类型
    this.valueType = '';
    this.valueSize = this._getValueSize();
    // values
    this.values = [];
    this.add(values);

    this.type = type;

    this.useCount = 0;

    this.list = {};
    this.needsUpdateList = [];

    this.buffer = this._getBuffer();
    this._origIndex = 3;
    this._addIndex = 4;

    this._interpolant = null;
    this._createInterpolant();
  }

  /**
   * @description 设置/获取关键帧激活状态
   */
  set enabled(value) {
    this._enabled = !!value;
  }

  get enabled() {
    return (
      !!(
        this._enabled &&
        this.propertyObject &&
        this.propertyObject[this.propertyName] !== undefined
      ) && this.values.length > 1 && (this.target.node && !this.target.node._signDisposed || !this.target.node)
    );
  }

  get currValue() {
    return this._currValue || (this.propertyObject ? this.propertyObject[this.propertyName] : 0);
  }

  set currValue(value) {
    this._currValue = value;
  }

  _getCurrValueByDirect(result, offset) {
    result[offset] = this.propertyObject[this.propertyName];
  }

  _setCurrValueByDirect(result, offset) {
    this.propertyObject[this.propertyName] = result[offset];
  }

  _getCurrValueByArray(result, offset) {
    const source = this.propertyObject[this.propertyName];
    let _offset = offset;
    for (let i = 0, n = source.length; i !== n; ++i) {
      result[_offset++] = source[i];
    }
  }

  _setCurrValueByArray(result, offset) {
    const value = [];
    for (let i = 0, j = this.valueSize; i < j; i++) {
      value.push(result[offset + i]);
    }

    this.propertyObject[this.propertyName] = value;
  }

  _getValueSize() {
    return BaseUtils.isArray(this.currValue) ? this.currValue.length : 1;
  }

  _getPropertyObject() {
    if (this._properties.length === 1) return this.target;
    const _properties = this._properties.slice(0, this._properties.length - 1);

    return ObjectUtils.utilsSafeGetObjectProperty(this.target, _properties.join('.'));
  }

  _getProperties(property) {
    let _property = property.slice(0);
    Object.keys(PropertyMapping).forEach(el => {
      if (property.includes(el)) {
        _property = _property.replace(el, PropertyMapping[el]);
      }
    });
    const _properties = _property.split('.');
    return _properties.filter(el => el);
  }

  _getBuffer() {
    let buffer;
    const { valueSize, currValue } = this;
    if (BaseUtils.isBoolean(currValue) || BaseUtils.isString(currValue)) {
      buffer = new Array(valueSize * 5);
    } else if (BaseUtils.isArray(currValue)) {
      buffer = new Float64Array(valueSize * 5);
    } else {
      buffer = new Float64Array(valueSize * 5);
    }

    return buffer;
  }

  /**
   * @description 添加关键帧时间点内容
   * @param {object|Array<object>} values - 时间点内容
   * @param values.id - 关键帧时间点id
    @param values.type - 关键帧时间点类型
    @param values.time - 关键帧时间点 单位秒
    @param values.value - 关键帧当前时间点对应数值
   */
  add(values) {
    const _values = this.valuesToArray(values);

    if (!_values.length) return null;

    _values.forEach(el => {
      if (this.list[el.id]) {
        console.warn('该关键帧动作轨迹id已被占用，请使用别的id标识！', el.id);
        return;
      }

      // if (typeof(this.currValue) !== typeof(el.value)) {
      //   console.warn('添加关键帧时间点失败：属性值类型不一致', this.currValue, el.value);
      //   return;
      // }

      const value = this._createTimeValue(el);
      ObjectUtils.utilsArrayAddNode(this.values, value);

      this.list[el.id] = value;
    });

    this.sortTimes();

    this._updateInterpolant();

    return this;
  }

  remove(values) {
    const _values = this.valuesToArray(values);
    _values.forEach(el => {
      let id = el;
      if (BaseUtils.isObject(el)) {
        id = el.id;
      }
      if (BaseUtils.isString(id)) {
        ObjectUtils.utilsArrayRemoveNode(this.values, this.list[id]);
        this.list[id] = null;
      }
    });

    this._updateInterpolant();
  }

  update(values) {
    const _values = this.valuesToArray(values);

    _values.forEach(el => {
      if (BaseUtils.isObject(el)) {
        if (this.list[el.id]) {
          this._createTimeValue(el, this.list[el.id]);
          this.list[el.id].needsUpdate = true;
          ObjectUtils.utilsArrayAddNode(this.needsUpdateList, el.id);
        }
      }
    });

    this.sortTimes();

    this._updateInterpolant();
  }

  sortTimes() {
    this.values.sort((a, b) => {
      return a.time - b.time;
    });
    this.owner._resetDuration(this.values[this.values.length - 1].time);
  }

  apply(accuIndex, forceUpdate) {
    const stride = this.valueSize;
    const { buffer } = this;
    const offset = accuIndex * stride + stride;

    for (let i = stride, e = stride + stride; i !== e; ++i) {
      if (buffer[i] !== buffer[i + stride] || forceUpdate) {
        // 更新代理信息
        this.setCurrValue(buffer, offset);
        break;
      }
    }

    // console.log(this.owner.currTime, this.propertyObject[this.propertyName]);
  }

  valuesToArray(values) {
    let _values = values;
    if (!BaseUtils.isArray(_values)) _values = [values];

    return _values;
  }

  _createTimeValue(obj, target = {}) {
    target.id = obj.id || MathTool.generateUUID();
    target.type = obj.type || this.type;
    target.time = obj.time || 0;
    target.value =
      obj.value !== undefined && obj.value !== null
        ? obj.value
        : this.propertyObject[this.propertyName];

    return target;
  }

  saveOriginalState() {
    this.bind();

    const { buffer, _origIndex } = this;
    const stride = this.valueSize;
    const originalValueOffset = stride * _origIndex;

    this.getCurrValue(buffer, originalValueOffset);

    for (let i = stride, e = originalValueOffset; i !== e; ++i) {
      buffer[i] = buffer[originalValueOffset + (i % stride)];
    }

    this._setIdentity();
  }

  _createInterpolant() {
    if (this._interpolant) this._interpolant = null;
    let interpolant;
    // 布尔值类型使用离散插值
    if (BaseUtils.isBoolean(this.currValue)) {
      interpolant = new CustomDiscreteInterpolant(null, null, null, null);
      this._setIdentity = this._setAdditiveIdentityOther;
    } else if (BaseUtils.isString(this.currValue) && BaseUtils.isColorString(this.currValue)) {
      interpolant = new ColorLinearInterpolant(null, null, null, null);
      this._setIdentity = this._setAdditiveIdentityOther;
    } else {
      interpolant = new LinearInterpolant(null, null, null, null);
      this._setIdentity = this._setAdditiveIdentityNumeric;
    }

    this._interpolant = interpolant;
  }

  _updateInterpolant() {
    if (!this._interpolant) this._createInterpolant();
    const { _interpolant } = this;
    const sampleValues = [];
    const times = [];
    this.values.forEach(el => {
      times.push(el.time);
      if (BaseUtils.isArray(el.value)) {
        sampleValues.push(...el.value);
      } else {
        sampleValues.push(el.value);
      }
    });

    _interpolant.parameterPositions = times;
    _interpolant.sampleValues = sampleValues;
    _interpolant.valueSize = this.valueSize;
    _interpolant.resultBuffer = this.buffer;
    _interpolant.colors = {};
  }

  _accumulate(accuIndex) {
    const { buffer } = this;
    const stride = this.valueSize;
    const offset = accuIndex * stride + stride;

    for (let i = 0; i !== stride; ++i) {
      buffer[offset + i] = buffer[i];
    }
  }

  bind() {
    // const { propertyObject, propertyName } = this;
    let bindingType = this.BindingType.Direct;
    if (BaseUtils.isArray(this.currValue)) {
      bindingType = this.BindingType.Array;
    }

    this.getCurrValue = this.GetterByBindingType[bindingType];
    this.setCurrValue = this.setterByBindingType[bindingType];
  }

  _setAdditiveIdentityNumeric() {
    const startIndex = this._addIndex * this.valueSize;
    const endIndex = startIndex + this.valueSize;

    for (let i = startIndex; i < endIndex; i++) {
      this.buffer[i] = 0;
    }
  }

  _setAdditiveIdentityOther() {
    const startIndex = this._origIndex * this.valueSize;
    const targetIndex = this._addIndex * this.valueSize;

    for (let i = 0; i < this.valueSize; i++) {
      this.buffer[targetIndex + i] = this.buffer[startIndex + i];
    }
  }

  dispose() {
    this.list = undefined;
    this.values = undefined;
    this.needsUpdateList = undefined;
    this.buffer = undefined;
    if (this._interpolant) {
      this._interpolant.parameterPositions = undefined;
      this._interpolant.sampleValues = undefined;
      this._interpolant.valueSize = undefined;
      this._interpolant.resultBuffer = undefined;
      this._interpolant = undefined;
    }
  }
}

KeyframeTrack.prototype.BindingType = {
  Direct: 0,
  Array: 1
};

KeyframeTrack.prototype.GetterByBindingType = [
  KeyframeTrack.prototype._getCurrValueByDirect,
  KeyframeTrack.prototype._getCurrValueByArray
];

KeyframeTrack.prototype.setterByBindingType = [
  KeyframeTrack.prototype._setCurrValueByDirect,
  KeyframeTrack.prototype._setCurrValueByArray
];
