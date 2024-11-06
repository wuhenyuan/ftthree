import KeyframeAnimation from '../animation/keyframe/KeyframeAnimation';
import StateAnimation from '../animation/state/StateAnimation';
import { ObjectUtils } from '../utils';

const _animations = new Map();

/**
 * 公共属性方法
 *
 * @param 动画功能混合
 */
/**
 * @param ObjectClass
 */
export default class AnimationMixin {
  constructor(app) {
    this.app = app;

    this._activeAnimations = [];
  }

  /**
   * @description 查询关键帧id
   */
  getAnimationById(id) {
    if (_animations.has(id)) return _animations.get(id);
    return null;
  }

  /**
   * @description 创建状态动画
   * @param {String} name - 状态动画名称
   * @param {String} id - 状态动画id
   * @param {Array<object>} tracks - 设置状态动画轨迹
   */
  create(...args) {
    const id = args[1];
    if (_animations.has(id)) {
      this.delete(id, false);
      console.warn('重复动画id，将移除旧的动画！');
    }
    let animation;
    if (this.isKeyframeManager) animation = new KeyframeAnimation(...args, this);
    else if (this.isStateManager) animation = new StateAnimation(...args, this);
    _animations.set(id, animation);

    this._activateAnimation(animation);

    return animation;
  }

  /**
   * @description 删除关键帧动画
   * @param {String} id - 关键帧动画id
   * @param {Boolean} deactivate - 是否退出激活状态，默认true
   */
  delete(id, deactivate = true) {
    const animation = _animations.get(id);

    animation.stop(!deactivate);

    animation.dispose();
    _animations.delete(id);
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
        track.useCount--;
      }
    }
  }

  dispose() {
    _animations.forEach(el => {
      el.dispose();
    });
    _animations.clear();
    this._activeAnimations = undefined;
  }
}
