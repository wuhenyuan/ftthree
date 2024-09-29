import { MathTool, ObjectUtils, BaseUtils } from '../../utils';
import KeyframeTrack from './KeyframeTrack';

/**
 *
 * 关键帧动画
 */
export default class KeyframeAnimation {
  static Counter = 0;

  /**
   * @description 创建关键帧动画
   * @param {string} name - 关键帧动画名称
   * @param {string} id - 关键帧动画id
   * @param {Array<object>} tracks - 设置动画关键帧
   * @param {object} owner - KeyframeManager
   */
  constructor(
    name = `关键帧动画${KeyframeAnimation.Counter}`,
    id = MathTool.generateUUID(),
    tracks = [],
    owner
  ) {
    this.owner = owner;
    this.name = name;
    this.id = id;
    KeyframeAnimation.Counter++;

    // 设置关键帧
    this.tracks = [];
    this.setTracks(tracks);

    // 动画是否处于激活状态
    this._enabled = true;
    this.duration = 0;
    // 动画持续时间
    this._resetDuration(0);
    // 时间(time)的比例因子, 可控制动画速度
    this.timeScale = 1;
    // 是否正向播放
    this._forward = true;  
    // 动画重复数量
    this.repetitions = Infinity;
    // 动画播放模式
    this.mode = 0;
    this._loopCount = -1;
    // 动画开始时间
    this._startTime = 0;
    // 当前动画时间
    this._currTime = 0;
    // 动画是否处于暂停状态
    this.paused = false;
    // 权重
    this.weight = 1;

    this._accuIndex = 0;

    this.list = {};

    this.clampWhenFinished = true;
    // 倒退到初始位置
    this.backToBegin = false; 
    // 是否强制更新
    this.forceUpdate = false;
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

  set currTime(value) {
    if (this.enabled) {
      this._currTime = Math.min(Math.max(value, 0), this.duration);
      this.forceUpdate = true;
      this.pause();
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
    if (BaseUtils.isString(value) && KeyframeAnimation.AnimationMode[value]) {
      this._mode = KeyframeAnimation.AnimationMode[value];
    } else {
      this._mode = value;
    }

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
    return this._mode;
  }

  /**
   * @description 添加关键帧
   * @param {string} targetId - 目标id
   * @param {string} trackId  - 关键帧动作id
   * @param {string} property - 关键帧操作属性
   * @param {Array} values - 关键帧信息
   * @param {string} type - 时间线类型
   * @param {object} owner - owner
   */
  add(targetId, trackId, property, values, type) {
    if (!property) return null;
    if (!this.list[trackId]) {
      const key = new KeyframeTrack(targetId, trackId, property, values, type, this);
      if (!key.target.isKeyframePermit) {
        console.warn('添加失败：无效目标id!', targetId);
        key.dispose();
        return null;
      } 

      if (!key.propertyObject) {
        console.warn('添加失败：无效的动画属性!', key.property);
        key.dispose();
        return null;
      }
      this.tracks.push(key);
      this.list[key.id] = key;

      if (this.owner._activeAnimations.includes(this)) {
        this.owner._activateTracks(key);
      }

      return key;
    } 
    console.warn('添加失败：该关键帧动作id已被占用，请使用别的id标识！', trackId);

    return null;
  }

  remove(id) {
    if (!id || !this.list[id]) return;
    const track = this.list[id];
    ObjectUtils.utilsArrayRemoveNode(this.tracks, track);
    track.dispose();
    this.list[id] = null;
  }

  setTracks(tracks) {
    if (BaseUtils.isArray(tracks)) {
      this.tracks = [];
      tracks.forEach(track => {
        this.add(track.id, track.property, track.values, track.type);
      });
    }
  }

  /**
   * @description 播放动画
   */
  play() {
    if (this.backToBegin) return this;
    this.enabled = true;
    this.paused = false;
    this.backToBegin = false;
    this.owner._activateAnimation(this);

    // // 一次、一次往返重新播放
    // if ((this.mode === 0 || this.mode === 1) && (this.currTime >= this.duration || this.currTime < 0)) {
      if ((this.mode === 0) && (this.currTime >= this.duration || this.currTime < 0)) {
      this._currTime = 0;
    }

    return this;
  }

  /**
   * @description 停止动画，回退到初始位置
   * @param backToBegin true 停止动画并回到初始状态 false 直接停止保持当前状态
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
   * @description 退出激活状态
   */
  _deactivateAnimation() {
    this.owner._deactivateAnimation(this);
    this.enabled = false;
  }

  /**
   * @description 暂停动画
   */
  pause() {
    this.paused = true;
  }

  /**
   * @description 动画处于运动过程中
   */
  isRunning() {
    return this.enabled && !this.paused && this.timeScale !== 0;
  }

  _update(deltaTime) {
    if (!this.enabled) {
      return;
    }

    let _deltaTime = deltaTime;
    // const timeDirection = Math.sign(_deltaTime);
    // const startTime = this._startTime;

    this._accuIndex ^= 1;
    const accuIndex = this._accuIndex;

    _deltaTime *= this._updateTimeScale(_deltaTime);

    const clipTime = this._updateTime(_deltaTime);

    // console.log(this.currTime);

    const weight = this._updateWeight(deltaTime);

    if (weight > 0) {
      this._lastClipTime = clipTime;
      for (let j = 0, m = this.tracks.length; j !== m; ++j) {
        if (this.tracks[j].enabled) {
          this.tracks[j]._interpolant.evaluate(clipTime);
          this.tracks[j]._accumulate(accuIndex, weight);
          this.tracks[j].apply(accuIndex, this.forceUpdate);
        }
      }

      this.forceUpdate = false;
    }
  }

  _updateTime(deltaTime) {
    const { duration, loop, backToBegin } = this;

    let loopCount = this._loopCount;

    const pingPong = loop === KeyframeAnimation.AnimationLoop.LoopPingPong;
    const reverseRepeat = loop === KeyframeAnimation.AnimationLoop.LoopReverseRepeat;

    let currTime = this._currTime + deltaTime;

    if ((pingPong && !this._forward) || reverseRepeat || backToBegin) currTime = this._currTime - deltaTime;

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

        // this.enabled = false;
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
          // currTime = 0;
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

  _updateTimeScale() {
    let timeScale = 0;
    if (!this.paused || this.backToBegin) {
      timeScale = this.timeScale;
    }
    return timeScale;
  }

  _updateWeight() {
    return this.weight;
  }

  _resetDuration(duration) {
    this.duration = Math.max(duration, this.duration || 0);
  }

  dispose() {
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
