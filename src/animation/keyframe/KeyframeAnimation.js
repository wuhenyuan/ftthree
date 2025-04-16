/* eslint-disable prefer-destructuring */
import BaseAnimation from '../BaseAnimation';
import { MathTool, BaseUtils } from '../../utils';

/**
 *
 * 关键帧动画
 */
export default class KeyframeAnimation extends BaseAnimation {
  static Counter = 0;

  /**
   * @description 创建关键帧动画
   * @param {string} name - 关键帧动画名称
   * @param {string} id - 关键帧动画id
   * @param {Array<object>} tracks - 设置动画关键帧
   * @param {Array<object>} tracks - 设置关键帧状态
   * @param states
   * @param {object} owner - KeyframeManager
   */
  constructor(
    name = `关键帧动画${KeyframeAnimation.Counter}`,
    id = MathTool.generateUUID(),
    tracks = [],
    states = [],
    owner
  ) {
    super(name, id, owner);

    this.isKeyframeAnimation = true;

    // 时间(time)的比例因子, 可控制动画速度
    this.timeScale = 1;
    // 是否正向播放
    this._forward = true;
    // 动画重复数量
    this.repetitions = Infinity;
    // 重复次数
    this._loopCount = -1;
    // 当前动画时间
    this._currTime = 0;
    // 动画是否处于暂停状态
    this.paused = false;
    // 权重
    this.weight = 1;
    this._accuIndex = 0;
    this.clampWhenFinished = true;
    // 倒退到初始位置
    this.backToBegin = false;
    // 是否强制更新
    this.forceUpdate = false;
    // 到达某个时间
    this._toTime = null;
    this._tempTimes = null;

    this.mode = 0;

    this.setTracks(tracks);
    this.setStates(states);
  }

  addState(...args) {
    super.addState(...args);
    this._signCurrState(this._currTime);
  }

  updateState(...args) {
    super.updateState(...args);
    this._signCurrState(this._currTime);
  }

  removeState(...args) {
    super.removeState(...args);
    this._signCurrState(this._currTime);
  }

  set currTime(value) {
    if (this.enabled) {
      // this._currTime = Math.min(Math.max(value, 0), this.duration);
      this._currTime = value;
      if (BaseUtils.isValid(value)) this.forceUpdate = true;
      this.pause();
    }
  }

  // 标志当前状态的变化
  _signCurrState(value) {
    this._currState = -1;
    if (this.states.length && value !== undefined) {
      const ii = this.states.findIndex(el => el.time === value);
      if (ii !== -1) this._currState = ii;
    }
  }

  get currTime() {
    return this._currTime;
  }

  // 循环模式
  get loop() {
    return this._loop;
  }

  set loop(value) {
    if (BaseUtils.isString(value) && KeyframeAnimation.AnimationLoop[value]) {
      this._loop = KeyframeAnimation.AnimationLoop[value];
    } else {
      this._loop = value;
    }
  }

  // 播放模式
  set mode(value) {
    super.mode = value;

    this._forward = true;
    // eslint-disable-next-line default-case
    switch (value) {
      case KeyframeAnimation.AnimationMode.Once:
        this.loop = KeyframeAnimation.AnimationLoop.LoopOnce;
        this.repetitions = 1;
        break;
      case KeyframeAnimation.AnimationMode.OncePingPong:
        this.loop = KeyframeAnimation.AnimationLoop.LoopPingPong;
        this.repetitions = 2;
        this._loopCount = 0;
        break;
      case KeyframeAnimation.AnimationMode.Repeat:
        this.loop = KeyframeAnimation.AnimationLoop.LoopRepeat;
        this.repetitions = Infinity;
        break;
      case KeyframeAnimation.AnimationMode.PingPong:
        this.loop = KeyframeAnimation.AnimationLoop.LoopPingPong;
        this.repetitions = Infinity;
        break;
      case KeyframeAnimation.AnimationMode.ReverseRepeat:
        this.loop = KeyframeAnimation.AnimationLoop.LoopReverseRepeat;
        this.repetitions = Infinity;
        this._forward = false;
        break;
    }
  }

  get mode() {
    return super.mode;
  }

  /**
   * @description 添加关键帧
   * @param {string|number} targetId - 目标id
   * @param {string} trackId -  - 关键帧动作id
   * @param {string} property - 关键帧操作属性
   * @param {Array} values - 关键帧信息
   * @param {string} type - 时间线类型
   * @param {object} owner - owner
   */
  add(targetId, trackId, property, values, type) {
    const track = super.add(targetId, trackId, property, values, type);
    return track;
  }

  /**
   * @description 播放动画
   */
  play() {
    if (this.backToBegin) return this;
    this.enabled = true;
    this.paused = false;
    this.backToBegin = false;
    // 播放过程中时间线不在状态线上
    this._signCurrState();
    // 重新播放设置当前时间为有效时间内
    this._currTime = Math.min(Math.max(this._currTime, 0), this.duration);
    this.owner._activateAnimation(this);

    // 一次、一次往返重新播放
    // if ((this.mode === 0 || this.mode === 1) && (this.currTime >= this.duration || this.currTime < 0)) {
    if (this.mode === 0 && (this.currTime >= this.duration || this.currTime < 0)) {
      this._currTime = 0;
    }

    return this;
  }

  /**
   * @description 停止动画，回退到初始位置
   * @param backToBegin - true 停止动画并回到初始状态 false 直接停止保持当前状态
   */
  stop(backToBegin = true) {
    if (backToBegin) {
      this.backToBegin = true;
    } else {
      this._deactivateAnimation();
    }

    return this;
  }

  /**
   * @description 暂停动画
   */
  pause() {
    this.paused = true;
    // 结束记录是否时间线处于状态线上
    this._signCurrState(this._currTime);
  }

  /**
   * @description 动画处于运动过程中
   */
  isRunning() {
    return super.isRunning() && !this.paused && this.timeScale !== 0;
  }

  _update(deltaTime) {
    if (!this.enabled) {
      return;
    }

    let _deltaTime = deltaTime;
    // const timeDirection = Math.sign(_deltaTime);
    // const startTime = this._startTime;

    const currTime = this.currTime;
    const paused = this.paused;

    this._accuIndex ^= 1;
    const accuIndex = this._accuIndex;

    _deltaTime *= this._updateTimeScale(_deltaTime);

    const clipTime = this._updateTime(_deltaTime);

    const weight = this._updateWeight(deltaTime);

    if (weight > 0) {
      this._lastClipTime = clipTime;
      for (let j = 0, m = this.tracks.length; j !== m; ++j) {
        if (this.tracks[j].enabled) {
          this.tracks[j]._interpolant.evaluate(clipTime);
          this.tracks[j]._accumulate(accuIndex);
          this.tracks[j].apply(accuIndex, this.forceUpdate);
        } else if (
          this.tracks[j].values.length === 1
          && ((this.paused && this.forceUpdate && currTime === this.tracks[j].values[0].time) || (!paused && clipTime === this.tracks[j].values[0].time))
        ) {
          // 只有一个点的情况仍然更改状态
          this.tracks[j].propertyObject[this.tracks[j].propertyName] = this.tracks[j].values[0].value;
        }
      }

      this.forceUpdate = false;
    }
  }

  _updateTime(deltaTime) {
    if (BaseUtils.isNumber(this.toTime)) {
      return this._updateToTime(deltaTime);
    }

    // 单个时间的关键帧
    if (this.tracks[0] && this.paused && this._currTime >= this.duration) {
      return this._currTime;
    }

    const { duration, loop, backToBegin } = this;

    let loopCount = this._loopCount;

    const pingPong = loop === KeyframeAnimation.AnimationLoop.LoopPingPong;
    const reverseRepeat = loop === KeyframeAnimation.AnimationLoop.LoopReverseRepeat;

    let currTime = this._currTime + deltaTime;

    if ((pingPong && !this._forward) || reverseRepeat || backToBegin)
      currTime = this._currTime - deltaTime;

    if (loop === KeyframeAnimation.AnimationLoop.LoopOnce) {
      if (loopCount === -1) {
        // started
        this._loopCount = 0;
      }

      if (currTime >= duration || currTime < 0) {
        if (currTime >= duration) {
          currTime = duration;
        } else if (currTime < 0) {
          currTime = 0;
        }

        this.pause();
        this._currTime = currTime;
        if (backToBegin) {
          this.backToBegin = false;
          this._deactivateAnimation();
        }
      } else {
        this._currTime = currTime;
      }
    } else {
      // 重复循环和往返循环
      if (loopCount === -1) {
        // started
        if (deltaTime >= 0) {
          loopCount = 0;
        }
      }

      if ((currTime >= duration || currTime < 0) && deltaTime) {
        const loopDelta = Math.floor(currTime / duration); // signed
        currTime -= duration * loopDelta;

        loopCount += Math.abs(loopDelta);

        if (pingPong) this._forward = (loopCount & 1) === 0;

        const pending = this.repetitions - loopCount;

        if (pending <= 0 || backToBegin) {
          currTime = loopDelta > 0 ? duration : 0;
          this.pause();
          this._loopCount = 0;
          this._currTime = currTime;
          if (backToBegin) {
            this.backToBegin = false;
            if (!this._forward) this._forward = true;
            this._deactivateAnimation();
          }
        } else {
          this._loopCount = loopCount;

          this._currTime = currTime;

          if (pingPong) {
            // 倒转时间
            this._currTime = duration - currTime;
            return this.currTime;
          }
        }
      } else {
        this._currTime = currTime;
      }
    }

    return currTime;
  }

  _updateToTime(deltaTime) {
    this._tempTimes.deltaTime += deltaTime;
    const t =
      this._tempTimes[0] +
      (this._tempTimes[1] - this._tempTimes[0]) *
        (this._tempTimes.deltaTime / Math.abs(this._tempTimes[1] - this._tempTimes[0]));
    this.currTime = t;
    if (
      (this._tempTimes.forward && t > this._tempTimes[1]) ||
      (!this._tempTimes.forward && t < this._tempTimes[1])
    ) {
      this.currTime = this._tempTimes[1];
      this.toTime = null;
    }
    // console.log(this.currTime);
    return this.currTime;
  }

  _updateTimeScale() {
    let timeScale = 0;
    if (!this.paused || this.backToBegin || BaseUtils.isValid(this.toTime)) {
      timeScale = this.timeScale;
    }
    return timeScale;
  }

  _updateWeight() {
    // return this.weight;
  }

  _resetDuration(duration) {
    this.duration = Math.max(duration, this.duration || 0);
  }

  /**
   * @description 设置动画进度(0~1);
   */
  set progress(value) {
    const _progress = MathTool.clamp(value, 0, 1.0);
    this.currTime = this.duration * _progress;
  }

  get progress() {
    return MathTool.clamp(this.currTime / this.duration, 0, 1.0);
  }

  /**
   * @description 强制当前时间过渡到指定时间，脱离关键帧时间线范围，时间可设置关键帧时间线之外的值
   * @param {number} value-时间
   */
  set toTime(value) {
    if (value === this.currTime) return;
    this._toTime = value;
    if (BaseUtils.isNumber(value)) {
      this._tempTimes = [this.currTime, value];
      // this._tempTimes.sort((a, b)=> a-b);
      this._tempTimes.forward = value > this.currTime;
      this._tempTimes.deltaTime = 0;
    }
  }

  get toTime() {
    return this._toTime;
  }

  /**
   * @description 切换状态
   */
  _toState() {
    const state = this.states[this.currState];
    this.toTime = state.time;

    return this;
  }

  dispose() {
    super.dispose();
    this.states = undefined;
  }
}

// 循环模式
KeyframeAnimation.AnimationLoop = {
  LoopOnce: 0,
  LoopRepeat: 1,
  LoopPingPong: 2,
  LoopReverseRepeat: 3
};

// 播放模式
KeyframeAnimation.AnimationMode = {
  Once: 0, // 一次
  OncePingPong: 1, // 一次往返
  Repeat: 2, // 循环
  PingPong: 3, // 循环往返
  ReverseRepeat: 4 // 反向循环
};
