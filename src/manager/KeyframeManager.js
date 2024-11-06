import AnimationMixin from './AnimationMixin';

export default class KeyframeManager extends AnimationMixin {
  constructor(app) {
    super(app)
    this.isKeyframeManager = true;

    this.app.animationManager.regist('Keyframe_Update', (delta, time) => {
      this.update(delta, time);
    });
  }

  /**
   * @description 创建关键帧动画
   * @param {String} name - 关键帧动画名称
   * @param {String} id - 关键帧动画id
   * @param {Array<object>} tracks - 设置动画关键帧
   * @param {Array<object>} tracks - 设置关键帧动画状态信息
   */
  create(name, id, tracks, states) {
    const animation = super.create(name, id, tracks, states);
    if (animation) {
      animation.pause();
      // 避免第一0帧时间的跳动
      // animation.enabled = false;
    }
    return animation;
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
  // getKeyframeById(id) {
  //   if (this.animations.has(id)) return this.animations.get(id);
  //   return null;
  // }

}
