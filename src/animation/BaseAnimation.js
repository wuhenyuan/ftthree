import KeyframeTrack from './keyframe/KeyframeTrack';
import StateTrack from './state/StateTrack';
import { BaseUtils, ObjectUtils } from '../utils';
import NumberExtractor from './state/NumberExtractor';

const _regex = /状态(\d+)/;

export default class BaseAnimation {
  constructor(name, id, owner) {
    this.name = name;
    this.id = id;
    this.owner = owner;
    this.constructor.Counter++;

    this.isAnimationPermit = true;

    // 动画是否处于激活状态
    this._enabled = true;
    // 动画持续时间
    this.duration = 0;
    // 重置动画时间
    this._resetDuration(0);
    // 动画进度
    this._progress = 0;
    // 动画开始时间
    this.startTime = 0;
    // 动画播放模式
    this._mode = 0;
    // 状态集合
    this.states = [];
    // 当前状态
    this._currState = -1;
    this._previousState = -1;

    // 设置轨迹内容
    this.tracks = [];
    this.list = {};

    this._stateNumberExtractor = new NumberExtractor();
  }

  setStates(states) {
    if (BaseUtils.isArray(states)) {
      this.states = [];
      states.forEach(state => {
        this.addState(state);
      });
    }
  }

  /**
   * @description 添加状态
   * @param {string|number} optins.id - 状态id
   * @param {string} optins.name -  - 状态名称
   * @param {number} optins.time - 状态时间
   */
  addState({ id = ObjectUtils.utilsCreateHash(8), name, time } = {}) {
    if (BaseUtils.isNumber(id) || BaseUtils.isNumberString(id)) {
      console.warn('id不能为纯数字');
      return null;
    }
    if (!this.states[id]) {
      const _name = this._generateStateName(name);
      this.states[id] = { id };
      if (_name !== undefined) this.states[id].name = _name;
      if (time !== undefined) this.states[id].time = time;
      ObjectUtils.utilsArrayAddNode(this.states, this.states[id]);
      return this.states[id];
    }
    console.warn('该id已被占用，请更换id!!!');
    return null;
  }

  /**
   * @param root0
   * @param root0.id
   * @param root0.name
   * @param root0.time
   * @description 更新状态信息
   */
  updateState({ id, name, time }) {
    if (this.states[id]) {
      if (name !== undefined) this.states[id].name = name;
      if (time !== undefined) this.states[id].time = time;
    }
  }

  /**
   * @description 删除关键帧状态
   * @param {string|number} id - 状态id
   */
  removeState(id) {
    if (this.states[id]) {
      const index = this.states.indexOf(this.states[id]);
      // 当前状态被删除后 重置状态为-1
      if (index !== -1 && index === this.currState) {
        this._currState = -1;
      }
      ObjectUtils.utilsArrayRemoveNode(this.states, this.states[id]);
      if (this.states[id].name && BaseUtils.isString(this.states[id].name)) {
        const match = this.states[id].name.match(_regex);
        if (match) {
          this._stateNumberExtractor.releaseNumber(Number(match[1]));
        }
      }
      this.states[id] = undefined;
    }
  }

  _generateStateName(name) {
    if (!BaseUtils.isValid(name)) {
      return `状态${this._stateNumberExtractor.extractNext()}`;
    }
    return name;
  }

  /**
   * @description 设置/获取关键帧名称
   */
  set name(newName) {
    this._name = newName;
  }

  get name() {
    return this._name;
  }

  /**
   * @description 设置/获取关键帧激活状态
   */
  set enabled(value) {
    this._enabled = !!value;
  }

  get enabled() {
    return this._enabled;
  }

  set progress(value) {
    this._progress = value;
  }

  get progress() {
    return this._progress;
  }

  _resetDuration(value) {
    this.duration = value;
  }

  isRunning() {
    return this.enabled;
  }

  set mode(value) {
    if (
      BaseUtils.isString(value) &&
      this.constructor.AnimationMode &&
      this.constructor.AnimationMode[value] !== undefined
    ) {
      this._mode = this.constructor.AnimationMode[value];
    } else {
      this._mode = value;
    }
  }

  get mode() {
    return this._mode;
  }

  setTracks(tracks) {
    if (BaseUtils.isArray(tracks)) {
      this.tracks = [];
      tracks.forEach(track => {
        this.add(track.targetId, track.trackId, track.property, track.values, track.type);
      });
    }
  }

  /**
   * @description 添加关键帧
   * @param {string} targetId - 目标id
   * @param {string} trackId -  - 关键帧动作id
   * @param {string} property - 关键帧操作属性
   * @param {Array} values - 关键帧信息
   * @param {string} type - 时间线类型
   * @param {object} owner - owner
   */
  add(targetId, trackId = ObjectUtils.utilsCreateHash(8), property, values, type) {
    if (!property) return null;
    if (!this.list[trackId]) {
      let track;
      if (this.isKeyframeAnimation) {
        track = new KeyframeTrack(targetId, trackId, property, values, type, this);
      } else if (this.isStateAnimation) {
        track = new StateTrack(targetId, trackId, property, values, this);
      }

      if (!track.target || !track.target.isAnimationPermit) {
        console.warn('添加失败：无效目标id!', targetId);
        track.dispose();
        return null;
      }

      if (!track.propertyObject) {
        console.warn('添加失败：无效的动画属性!', track.property);
        track.dispose();
        return null;
      }
      this.tracks.push(track);
      this.list[track.id] = track;

      if (this.owner._activeAnimations.includes(this)) {
        this.owner._activateTracks(track);
      }

      return track;
    }
    console.warn('添加失败：该id已被占用，请更换id标识！', trackId);

    return null;
  }

  remove(id) {
    if (!id || !this.list[id]) return;
    const track = this.list[id];
    ObjectUtils.utilsArrayRemoveNode(this.tracks, track);
    track.dispose();
    this.list[id] = null;
  }

  /**
   * @description 退出激活状态
   */
  _deactivateAnimation() {
    this.owner._deactivateAnimation(this);
    this.enabled = false;
  }

  /**
   * @description 设置当前状态
   */
  set currState(value) {
    if (BaseUtils.isNumber(value)) {
      if (this.currState === value || !this.tracks.length || (!this.tracks[0].values[value] && this.isStateAnimation)) {
      // if (!this.tracks.length || !this.tracks[0].values[value]) {
        // console.warn(`状态设置异常！${value}`);
        return;
      }
      this.previousState = this._currState;
      this._currState = value;
      this._toState();
    }
  }

  _toState() {}

  get currState() {
    return this._currState;
  }

  set previousState(value) {
    this._previousState = value;
  }

  get previousState() {
    return this._previousState;
  }

  dispose() {
    this._isDisposed = true;
    if (this.tracks && this.tracks.length) {
      this.tracks.forEach(el => {
        el.dispose();
      });
    }

    this.owner = undefined;
    this.tracks = undefined;
    this.list = undefined;
  }
}
