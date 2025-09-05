import SpriteSheetAnimation from "./SpriteSheetAnimation";

export default class SpriteSheetMixer {
  static animations = [];

  /**
   * 添加动画到 Mixer
   * @param {SpriteSheetAnimation} anim 
   */
  static Action(texture, tilesHoriz, tilesVert, totalFrames, frameDuration) {
    // texture._signSpriteSheetAnimation = true;
    const animation = new SpriteSheetAnimation(texture, tilesHoriz, tilesVert, totalFrames, frameDuration);
    this.animations.push(animation);
    return animation;
  }

  /**
   * 从 Mixer 移除动画
   * @param {SpriteSheetAnimation} anim 
   */
  static Remove(anim) {
    const index = this.animations.indexOf(anim);
    if (index !== -1) {
      this.animations.splice(index, 1);
    }
  }

  /**
   * 更新所有动画
   * @param {number} deltaMs 每帧时间（毫秒）
   */
  static Update(deltaMs) {
    if (this.animations.length === 0) return;
    this.animations.forEach(anim => anim.update(deltaMs));
  }

  /**
   * 清空所有动画
   */
  static Clear() {
    this.animations.length = 0;
  }
}
