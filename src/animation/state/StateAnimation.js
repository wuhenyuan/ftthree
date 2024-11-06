import BaseAnimation from '../BaseAnimation';
import { MathTool, BaseUtils, ObjectUtils } from '../../utils';
import { ValueTypes } from '../BaseTrack';

/**
 *
 * 状态动画
 */
export default class StateAnimation extends BaseAnimation {
  static Counter = 0;

  constructor(
    name = `状态动画${StateAnimation.Counter}`,
    id = MathTool.generateUUID(),
    tracks = [],
    states = [],
    owner
  ) {
    super(name, id, owner);

    this.isStateAnimation = true;
    // 动画持续时间，默认1s
    this.duration = 1;

    // 状态动画默认为0状态，关键帧默认为-1
    this._currState = 0;
    this._previousState = 0;

    this._toStateDuration = null;
    this.setStates(states);
    this.setTracks(tracks);
    // 初始化自动跳转当前状态
    // setTimeout(() => {
    this._toState();
    // });
  }

  /**
   * @description 统一设置状态动画类型
   */
  set mode(value) {
    super.mode = value;
    this.tracks.forEach(el => {
      el.mode = value;
    });
  }

  get mode() {
    return super.mode;
  }

  add(targetId, trackId, property, values = []) {
    // 动画参数的轨迹信息需同步状态内容
    const _values = values.slice(0, this.states.length);
    const track = super.add(targetId, trackId, property, _values);
    this._adaptiveValues();
    return track;
  }

  /**
   * @description 添加关键帧状态
   * @param {string|number} optins.id - 状态id
   * @param state
   * @param {string} optins.name -  - 状态名称
   */
  addState(state) {
    const _state = super.addState(state);
    if (_state) this._adaptiveValues();
    return _state;
  }

  /**
   * @param state
   * @description 更新状态信息: 如名称
   */
  updateState(state) {
    super.updateState(state);
  }

  /**
   * @description 删除关键帧状态
   * @param {string|number} id - 状态id
   */
  removeState(id) {
    const state = this.states[id];
    if (state) {
      const index = this.states.indexOf(state);
      super.removeState(id);
      this._adaptiveValues(index);
    }
  }

  /**
   * @param deleteIndex
   * @description 自适应
   */
  _adaptiveValues(deleteIndex) {
    if (!this.tracks.length) return;
    const statesLength = this.states.length;
    const valuesLength = this.tracks[this.tracks.length - 1].values.length;
    if (statesLength !== valuesLength) {
      // 添加
      if (statesLength > valuesLength) {
        const count = statesLength - valuesLength;
        for (let i = 0, mm = count; i !== mm; ++i) {
          for (let j = 0, m = this.tracks.length; j !== m; ++j) {
            const track = this.tracks[j];
            if (track.values.length === statesLength) continue;
            let value;
            let name;
            // if (track.values[this.currState]) {
            //   value = track.values[this.currState].value;
            //   name = track.values[this.currState].name;
            // } else 
            if (track.valueType === ValueTypes.State) {
              // k其他动画状态时,使用子动画的当前状态作为父状态的当前状态
              value = track.target.states[track.target.currState]?.id;
              name = value ? track.target.states[track.target.currState].name : '请选择';
            } else {
              value = track.currValue;
              name = track.name;
            }
            track.add({
              id: ObjectUtils.utilsCreateHash(8),
              value,
              name
            });
          }
        }
      } else {
        if (!BaseUtils.isValid(deleteIndex)) return;
        // 删除
        for (let j = 0, m = this.tracks.length; j !== m; ++j) {
          const track = this.tracks[j];
          track.remove(track.values[deleteIndex]);
        }
      }
    }
  }

  /**
   * @description 切换状态
   */
  _toState() {
    this.enabled = true;
    this.owner._activateAnimation(this);

    for (let j = 0, m = this.tracks.length; j !== m; ++j) {
      if (this.tracks[j].enabled && this.currState !== -1) {
        this.tracks[j]._toState();
      }
    }

    return this;
  }

  /**
   * @description 停止动画，回退到初始位置
   */
  stop() {
    this._deactivateAnimation();
    return this;
  }

  isRunning() {
    return super.isRunning() && this.tracks.some(el => el._isPlaying());
  }

  dispose() {
    super.dispose();
  }
}
