import { LinearInterpolant } from 'three';
import CustomDiscreteInterpolant from './keyframe/interpolants/CustomDiscreteInterpolant';
import ColorLinearInterpolant from './keyframe/interpolants/ColorLinearInterpolant';
import { MathTool, ObjectUtils, BaseUtils } from '../utils';
import { _removeFromParentEvent } from '../events';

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
  'target.z': 'tz'
};

const skyManagerMap = {
  '__skyManager_sky': '__skyManager',
  '__skyManager_cloud': '__skyManager',
  '__skyManager_fogs': '__skyManager',
  '__skyManager': '__skyManager',
}

export const ValueTypes = {
  Boolean: 'boolean',
  String: 'string',
  Color: 'color',
  Array: 'array',
  Number: 'number',
  State: 'state'
};

export default class BaseTrack {
  constructor(targetId, trackId, property, owner) {
    this.id = trackId || MathTool.generateUUID();

    this.owner = owner;

    this.property = property;

    this._properties = this._getProperties(property);

    this.target = this._getTarget(targetId);
    this.propertyObject = this._getPropertyObject();
    this.propertyName = this._properties[this._properties.length - 1];

    this._enabled = true;

    this.useCount = 0; // 引用数量

    this.generateValueType();

    // values
    this.values = [];
    this.list = {};
    // 当前值
    this._currValue = 0;
    this.valueSize = this._getValueSize();

    this.buffer = this._getBuffer();
    this._origIndex = 3;
    this._addIndex = 4;

    this._interpolant = null;
    this._createInterpolant();

    if (this.target && this.target.isProxy) {
      const object = ObjectUtils.utilsFindParent(this.target, obj => !obj.parent);
      this.bindRemoveFromParentEvent(targetId, object);

      if (this.target !== object && object.isLayer) {
        this.bindRemoveFromParentEvent(targetId, this.target);
      }
    }
  }

  bindRemoveFromParentEvent(targetId, object) {
    object.one(_removeFromParentEvent.type, () => {
      if (!this._isDisposed && !object._isBreakup && !object._signRemoveFromParent) {
        const owner0 = this.owner;
        this.owner.remove(this.id);

        owner0.owner.app.eventsManger.emitDeleteTrackForObject3dEvent({
          trackId: this.id,
          animationId: owner0.id,
          objectId: object.id,
          targetId,
          animationType: owner0.isStateAnimation ? 'state' : 'keyframe',
          property: this.property
        });

        object._signRemoveFromParent = true;
      }
    });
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

  get currValue() {
    return this._currValue || (this.propertyObject ? this.propertyObject[this.propertyName] : 0);
  }

  set currValue(value) {
    this._currValue = value;
  }

  _getValueSize() {
    return this.valueType === ValueTypes.Array ? this.currValue.length : 1;
  }

  _getBuffer() {
    let buffer;
    const { valueSize } = this;
    if (
      this.valueType === ValueTypes.Boolean ||
      this.valueType === ValueTypes.String ||
      this.valueType === ValueTypes.Color ||
      this.valueType === ValueTypes.State
    ) {
      buffer = new Array(valueSize * 5);
    } else {
      buffer = new Float32Array(valueSize * 5);
    }

    return buffer;
  }

  _getTarget(targetId) {
    if (this.property === 'STATE') {
      const target = this.owner.owner.getAnimationById(targetId);
      if (target !== this.owner) return target;
      return null;
    }
    const id = targetId.includes('__skyManager') ? skyManagerMap[targetId] : targetId;
    return this.owner.owner.app.getObjectById(id) || {};
  }

  generateValueType() {
    if (!this.propertyObject) return;
    // 数据类型
    this.valueType = null;
    const currValue = this.propertyObject[this.propertyName];
    if (this.property === 'STATE') {
      this.valueType = ValueTypes.State;
      this.target.STATE = {};
    } else if (BaseUtils.isBoolean(currValue)) {
      this.valueType = ValueTypes.Boolean;
    } else if (BaseUtils.isString(currValue)) {
      this.valueType = ValueTypes.String;
      if (BaseUtils.isColorString(this.currValue)) {
        this.valueType = ValueTypes.Color;
      }
    } else if (BaseUtils.isArray(currValue)) {
      this.valueType = ValueTypes.Array;
    } else if (BaseUtils.isNumber(currValue)) {
      this.valueType = ValueTypes.Number;
    }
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

  _getPropertyObject() {
    if (this._properties.length === 1) return this.target;
    const _properties = this._properties.slice(0, this._properties.length - 1);

    return ObjectUtils.utilsSafeGetObjectProperty(this.target, _properties.join('.'));
  }

  /**
   * @description 设置/获取属性的激活状态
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
      ) &&
      (this.values.length > 1 || (this.isStateTrack && this.values.length > 0)) &&
      ((this.target.node && !this.target.node._signDisposed) || !this.target.node)
    );
  }

  /**
   * @description 添加属性内容
   * @param {object|Array<object>} values - 时间点内容
   * @param values.id - 属性id
    @param values.type - 属性类型
    @param values.time - 属性时间点 单位秒
    @param values.value - 属性对应数值
   */
  add(values) {
    const _values = this.valuesToArray(values);

    if (!_values.length) return null;

    _values.forEach(el => {
      if (!BaseUtils.isValid(el.id)) el.id = ObjectUtils.utilsCreateHash(8);
      if (this.list[el.id]) {
        console.warn('该id已被占用，请更换id标识！', el.id);
        return;
      }

      // if (typeof(this.currValue) !== typeof(el.value)) {
      //   console.warn('添加关键帧时间点失败：属性值类型不一致', this.currValue, el.value);
      //   return;
      // }

      const value = this._generateValue(el);
      ObjectUtils.utilsArrayAddNode(this.values, value);

      this.list[el.id] = value;
    });

    if (this.values.length === 1) this.saveOriginalState();

    return this;
  }

  /**
   * @description 移除属性内容
   * @param {object|Array<object>|string} values - 时间点内容
   */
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
  }

  update(values) {
    const _values = this.valuesToArray(values);

    _values.forEach(el => {
      if (BaseUtils.isObject(el)) {
        if (this.list[el.id]) {
          this._generateValue(el, this.list[el.id]);
        }
      }
    });

    return _values;
  }

  _generateValue(obj, target = {}) {
    target.id = obj.id;
    if (BaseUtils.isValid(obj.value)) {
      target.value = obj.value;
    } else if (this.valueType === ValueTypes.State) {
      target.value = -1;
    } else {
      target.value = this.propertyObject[this.propertyName];
    }
    return target;
  }

  valuesToArray(values) {
    let _values = values;
    if (!BaseUtils.isArray(_values)) _values = [values];

    return _values;
  }

  _getCurrValueByDirect(result, offset) {
    result[offset] = this.propertyObject[this.propertyName];
  }

  _setCurrValueByDirect(result, offset) {
    this.propertyObject[this.propertyName] = result[offset];
    // console.log(this.propertyObject[this.propertyName]);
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

  apply(accuIndex, forceUpdate) {
    const stride = this.valueSize;
    const { buffer } = this;
    const offset = accuIndex * stride + stride;

    for (let i = stride, e = stride + stride; i !== e; ++i) {
      if (
        buffer[i] !== buffer[i + stride] ||
        (this.propertyObject[this.propertyName] !== buffer[i + stride] && this.isStateTrack) ||
        forceUpdate
      ) {
        // 更新代理信息
        this.setCurrValue(buffer, offset);
        break;
      }
    }
  }

  bind() {
    let bindingType = this.BindingType.Direct;
    if (this.valueType === ValueTypes.Array) {
      bindingType = this.BindingType.Array;
    }

    this.getCurrValue = this.GetterByBindingType[bindingType];
    this.setCurrValue = this.setterByBindingType[bindingType];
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
    if (this.valueType === ValueTypes.Boolean) {
      interpolant = new CustomDiscreteInterpolant(null, null, null, null);
      this._setIdentity = this._setAdditiveIdentityOther;
    } else if (this.valueType === ValueTypes.Color) {
      interpolant = new ColorLinearInterpolant(null, null, null, null);
      this._setIdentity = this._setAdditiveIdentityOther;
    }
    // else if (this.valueType === ValueTypes.State) {
    //   interpolant = null;
    //   this._setIdentity = null;
    // }
    else {
      interpolant = new LinearInterpolant(null, null, null, null);
      this._setIdentity = this._setAdditiveIdentityNumeric;
    }

    this._interpolant = interpolant;
  }

  _accumulate(accuIndex, overflowValue) {
    const { buffer } = this;
    const stride = this.valueSize;
    const offset = accuIndex * stride + stride;

    if (overflowValue) {
      this._interpolant.interpolate_(1, 0, overflowValue, 1);
    }

    for (let i = 0; i !== stride; ++i) {
      buffer[offset + i] = buffer[i];
    }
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

  /**
   * @description 释放内存
   */
  dispose() {
    this._isDisposed = true;
    this.owner = undefined;
    this.list = undefined;
    this.values = undefined;
    this.propertyObject = undefined;
    this.target = undefined;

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

BaseTrack.prototype.BindingType = {
  Direct: 0,
  Array: 1
};

BaseTrack.prototype.GetterByBindingType = [
  BaseTrack.prototype._getCurrValueByDirect,
  BaseTrack.prototype._getCurrValueByArray
];

BaseTrack.prototype.setterByBindingType = [
  BaseTrack.prototype._setCurrValueByDirect,
  BaseTrack.prototype._setCurrValueByArray
];
