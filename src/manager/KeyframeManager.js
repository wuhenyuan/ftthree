import KeyframeAnimation from '../animation/keyframe/KeyframeAnimation';
import { ObjectUtils } from '../utils';

export default class KeyframeManager {
  constructor(app) {
    this.app = app;
    this.animations = new Map();

    this._activeAnimations = [];

    this.app.animationManager.regist('Keyframe_Update', (delta, time) => {
      this.update(delta, time);
    });
  }

  /**
   * @description 创建关键帧动画
   * @param {String} name - 关键帧动画名称
   * @param {String} id - 关键帧动画id
   * @param {Array<object>} tracks - 设置动画关键帧
   */
  create(name, id, tracks) {
    if (this.animations.has(id)) {
      this.delete(id, false);
      console.warn('存在该id的关键帧动画，移除旧的关键帧动画！');
    }
    const animation = new KeyframeAnimation(name, id, tracks, this);
    this.animations.set(id, animation);

    this._activateAnimation(animation);
    animation.pause();

    return animation;
  }

  /**
   * @description 删除关键帧动画
   * @param {String} id - 关键帧动画id
   * @param {Boolean} deactivate - 是否退出激活状态，默认true
   */
  delete(id, deactivate = true) {
    const animation = this.animations.get(id);

    animation.stop(!deactivate);
    
    animation.dispose();
    this.animations.delete(id);
  
  }

  /**
   * @description 激活动画
   */
  _activateAnimation(animation) {
    if (!this._activeAnimations.includes(animation)) {
      ObjectUtils.utilsArrayAddNode(this._activeAnimations, animation);
      for (let i = 0, n = animation.tracks.length; i !== n; ++i) {
        const track = animation.tracks[i];

        this._activateTracks(track);
      }
    }
  }

  _activateTracks(track) {
    // eslint-disable-next-line no-param-reassign
    if (track.useCount++ === 0) {
      track.saveOriginalState();
    }
  }

  /**
   * @description 退出激活状态
   */
  _deactivateAnimation(animation) {
    if (this._activeAnimations.includes(animation)) { 
      ObjectUtils.utilsArrayRemoveNode(this._activeAnimations, animation);
  
      for (let i = 0, n = animation.tracks.length; i !== n; ++i) {
        const track = animation.tracks[i];
        track.useCount --;
      }
     }
    
  }

  update(deltaTime) {
    if (this._activeAnimations && this._activeAnimations.length) {
      for (let i = 0; i < this._activeAnimations.length; i++) {
        const animation = this._activeAnimations[i];
  
        animation._update(deltaTime); 
      }
    }
    
  }

  /**
   * @description 查询关键帧id
   */
  getKeyframeById(id) {
    if (this.animations.has(id)) return this.animations.get(id);
    return null;
  }

  dispose() {
    this.animations.forEach(el => {
      el.dispose();
    })
    this.animations.clear();
    this._activeAnimations = undefined;
  }
}
