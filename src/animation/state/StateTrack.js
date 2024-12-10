import createTween from '../TweenTool';
import { BaseUtils } from '../../utils';
import BaseTrack, { ValueTypes } from '../BaseTrack';
import EasingMode from './ease';

export default class StateTrack extends BaseTrack {
  constructor(targetId, trackId, property, values, owner) {
    super(targetId, trackId, property, owner);
    this.isStateTrack = true;

    this._mode = 0;

    this._accuIndex = 0;

    this._tween = null;

    this.boundOnUpdateHandler = this._onUpdate.bind(this);

    this.add(values);
  }

  // 播放模式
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

    if (EasingMode[this._mode]) {
      if (this._tween) {
        this._tween.easing(EasingMode[this._mode]);
      }
    }
  }

  get mode() {
    return this._mode;
  }

  _isPlaying() {
    return this.enabled && this._tween && this._tween.isPlaying();
  }

  _stopTween() {
    if (this._tween) {
      this._tween.stop();
      this._tween = null;
    }
  }

  _toState() {
    if (this.valueType === ValueTypes.State) {
      const { currState } = this.owner;
      if (!this.values[currState]) return;
      const { value } = this.values[currState];
      const state = this.target.states[value];
      if (state) {
        const state2 = this.target.states[state.id];
        this.target.currState = this.target.states.indexOf(state2);
      }
    } else {
      this._updateInterpolant();
      this._stopTween();
      this._tween = createTween(
        { value: BaseUtils.isValid(this.owner._toStateDuration) ? 1 : 0 },
        { value: 1 },
        BaseUtils.isValid(this.owner._toStateDuration) ? this.owner._toStateDuration * 1000 : this.owner.duration * 1000,
        0,
        EasingMode[this._mode]
      )
        .onUpdate(this.boundOnUpdateHandler)
        .start();
    }
  }

  _onUpdate({ value }) {
    // console.log(value);
    this._accuIndex ^= 1;
    const accuIndex = this._accuIndex;
    this._interpolant.evaluate(value);
    this._accumulate(accuIndex, value > 1 || value < 0 ? value : undefined);
    this.apply(accuIndex);
  }

  /**
   * @description 添加状态内容
   * @param {object|Array<object>} values - 状态内容
   * @param values.id - 状态id
    @param values.value - 当前状态对应数值
   */
  add(values) {
    const needsUpdate = super.add(values);
    if (!needsUpdate) return null;

    this._updateInterpolant();

    return this;
  }

  /**
   * @description 移除状态内容
   * @param {object|Array<object>|string} values - 状态内容
   */
  remove(values) {
    super.remove(values);
    this._updateInterpolant();
  }

  /**
   * @description 移除状态内容
   * @param {object} values - 需要更新的状态内容
   */
  update(values) {
    const _values = super.update(values);
    this._updateInterpolant();
    const { currState } = this.owner;
    _values.forEach(el => {
      // 更新当前状态的信息 直接切换更新的内容
      if (el.id === this.values[currState]?.id) {
        if (this.valueType === ValueTypes.State) {
          const state = this.target.states[currState];
          if (this.target.isKeyframeAnimation) {
            // 关键帧动画状态
            this.target.currState = state.time;
          } else if (this.target.isStateAnimation) {
            // 状态动画状态
            // 直接跳转
            this.target._toStateDuration = 0.0;
            this.target.currState = this.target.states.indexOf(state);
            this.target._toStateDuration = null;
          }
        } else {
          this._stopTween();
          this._onUpdate({ value: 1 });
        }
      }
    });
  }

  _updateInterpolant() {
    super._updateInterpolant();
    // eslint-disable-next-line no-unused-vars
    const { currState, previousState } = this.owner;
    // eslint-disable-next-line no-unused-vars
    const isPlaying = this._isPlaying();
    let s;
    let e;
    // if (!isPlaying) {
    //   s = this.values[previousState]?.value;
    //   e = this.values[currState]?.value;
    // } else {
    //   s = this.currValue;
    //   e = this.values[currState]?.value;
    // }

    s = this.currValue;
    e = this.values[currState]?.value;

    if (s !== e && (s === undefined || e === undefined)) {
      if (s === undefined) s = e;
      else e = s;
    }

    if (this.valueType === ValueTypes.Array) {
      this._interpolant.sampleValues = [...s, ...(e || [])];
    } else {
      this._interpolant.sampleValues = [s, e];
    }

    if (this.valueType === ValueTypes.Boolean) {
      // 布尔状态切换
      this._interpolant.parameterPositions = [0, 0.001];
    } else {
      this._interpolant.parameterPositions = [0, 1];
    }
  }

  _generateValue(obj, target) {
    const _target = super._generateValue(obj, target);
    // 关键帧状态
    if (this.valueType === ValueTypes.State) _target.name = obj.name;

    return _target;
  }
}

StateTrack.AnimationMode = {
  Linear: 0, // 线性
  Quadratic: 1, // 二次幂
  Cubic: 2, // 三次幂
  Quartic: 3, // 四次幂
  Quintic: 4, // 五次幂
  Sinusoidal: 5, // 正弦
  Bounce: 6, // 弹跳
  Elastic: 7, // 弹性
  StartJumpEase: 8, // 跳跃（开始）
  halfJumpEase: 9, // 跳跃（中间）
  EndJumpEase: 10 // 跳跃（结束）
};
