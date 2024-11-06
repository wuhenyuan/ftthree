import BaseTrack from '../BaseTrack';

// 关键帧轨迹
export default class KeyframeTrack extends BaseTrack {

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
    super(targetId, trackId, property, owner);
    this.isKeyframeTrack = true;

    this.type = type;

    this.add(values);
  }

  /**
   * @description 添加关键帧时间点内容
   * @param {object|Array<object>} values - 时间点内容
   * @param values.id - 关键帧时间点id
   * @param values.type - 关键帧时间点类型
   * @param values.time - 关键帧时间点 单位秒
   * @param values.value - 关键帧当前时间点对应数值
   */
  add(values) {
    const needsUpdate = super.add(values);
    if (!needsUpdate) return null;
    this.sortTimes();

    this._updateInterpolant();

    return this;
  }

  remove(values) {
    super.remove(values);
    this._updateInterpolant();
  }

  update(values) {
    super.update(values);
    this.sortTimes();
    this._updateInterpolant();
  }

  sortTimes() {
    this.values.sort((a, b) => {
      return a.time - b.time;
    });
    this.owner._resetDuration(this.values[this.values.length - 1].time);
  }

  _generateValue(obj, target) {
    const _target = super._generateValue(obj, target);
    _target.type = obj.type || this.type;
    _target.time = obj.time || _target.time || 0;

    return _target;
  }

}

