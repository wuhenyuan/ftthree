import { RepeatWrapping } from 'three';

export default class SpriteSheetAnimation {
  /**
   * @param {THREE.Texture} texture 需要播放动画的纹理
   * @param {number} tilesHoriz 横向帧数量
   * @param {number} tilesVert 纵向帧数量
   * @param {number} totalFrames 总帧数
   * @param {number} frameDuration 每帧显示时长(毫秒)
   */
  constructor(texture, tilesHoriz, tilesVert, totalFrames, frameDuration) {
    this.texture = texture;
    this._tilesHorizontal = tilesHoriz;
    this._tilesVertical = tilesVert;
    this.totalFrames = totalFrames;
    this.frameDuration = frameDuration;

    this.currentFrame = 0; // 当前帧索引
    this.elapsedTime = 0; // 当前帧已用时间
    this.isPlaying = true; // 播放状态
    this.loop = true; // 是否循环播放
    this.playbackSpeed = 1.0; // 播放速度倍数

    // 配置纹理
    if (this.texture) {
      this.texture.wrapT = RepeatWrapping;
      this.texture.wrapS = RepeatWrapping;
      this.repeatTexture();
    }
  }

  set tilesHorizontal(value) {
    this._tilesHorizontal = value;
    this.repeatTexture();
  }

  get tilesHorizontal() {
    return this._tilesHorizontal;
  }

  set tilesVertical(value) {
    this._tilesVertical = value;
    this.repeatTexture();
  }

  get tilesVertical() {
    return this._tilesVertical;
  }

  resetTexture() {
    if (this.texture) {
      this.texture.offset.set(0, 0);
      this.texture.repeat.set(1, 1);
    }
  }

  repeatTexture() {
    if (this.texture) {
      this.texture.repeat.set(1 / this.tilesHorizontal, 1 / this.tilesVertical);
    }
  }

  /**
   * 更新动画帧
   * @param {number} deltaMs 每帧时间(毫秒)
   */
  update(deltaMs) {
    if (!this.isPlaying) return;
    if (!this.texture) return;

    this.elapsedTime += deltaMs * 1000 * this.playbackSpeed;

    while (this.elapsedTime > this.frameDuration) {
      this.elapsedTime -= this.frameDuration;
      this.currentFrame++;

      if (this.currentFrame >= this.totalFrames) {
        if (this.loop) {
          this.currentFrame = 0;
        } else {
          this.currentFrame = this.totalFrames - 1;
          this.isPlaying = false;
          break;
        }
      }

      this._updateTextureOffset();
    }
  }

  /**
   * 播放动画
   */
  play() {
    this.isPlaying = true;
  }

  /**
   * 暂停动画
   */
  pause() {
    this.isPlaying = false;
  }

  /**
   * 跳到指定帧
   * @param {number} frameIndex 帧索引
   */
  gotoFrame(frameIndex) {
    this.currentFrame = Math.max(0, Math.min(frameIndex, this.totalFrames - 1));
    this._updateTextureOffset();
  }

  /**
   * 设置播放速度
   * @param {number} speed 倍速(1为正常速度)
   */
  setSpeed(speed) {
    this.playbackSpeed = speed;
  }

  /**
   * 更新纹理UV偏移
   * @private
   */
  _updateTextureOffset() {
    if (!this.texture) return;
    const column = this.currentFrame % this.tilesHorizontal;
    const row = Math.floor(this.currentFrame / this.tilesHorizontal);

    this.texture.offset.x = column / this.tilesHorizontal;
    this.texture.offset.y = row / this.tilesVertical;
  }
}
