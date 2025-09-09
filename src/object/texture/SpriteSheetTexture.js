import SpriteSheetMixer from '../../utils/textureAnimation/SpriteSheetMixer';
import { BaseUtils } from '../../utils';

export default class SpriteSheetTexture {
  constructor(name, texture, tilesHoriz, tilesVert, speed = 1) {
    this.name = name;
    this.tilesHoriz = tilesHoriz;
    this.tilesVert = tilesVert;
    this.action = SpriteSheetMixer.Action(
      texture,
      tilesHoriz,
      tilesVert,
      tilesHoriz * tilesVert,
      60
    );
    this.isSpriteSheetTexture = true;
    this.texture = texture;
    this.speed = speed; // 播放速度
  }

  set texture(value) {
    this._texture = value;
    this.action.texture = value;
  }

  get texture() {
    return this._texture;
  }

  set speed(value) {
    if (BaseUtils.isNumber(value)) this.action.playbackSpeed = value;
  }

  get speed() {
    return this.action.playbackSpeed;
  }

  set enabled(value) {
    this.action.isPlaying = !!value;
    if (!value) {
      this.action.resetTexture();
    } else {
      this.action.repeatTexture();
    }
  }

  get enabled() {
    return this.action.isPlaying;
  }

  update(params) {
    if (
      (BaseUtils.isNumber(params.tilesHoriz) && params.tilesHoriz !== this.tilesHoriz) ||
      (BaseUtils.isNumber(params.tilesVert) && params.tilesVert !== this.tilesVert)
    ) {
      this.tilesHoriz = params.tilesHoriz;
      this.tilesVert = params.tilesVert;
      this.action.tilesHorizontal = this.tilesHoriz;
      this.action.tilesVertical = this.tilesVert;
      this.action.totalFrames = this.tilesHoriz * this.tilesVert;
    }

    this.speed = params.speed; // 播放速度
  }
}
