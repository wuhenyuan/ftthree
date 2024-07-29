import LineProxy from '../LineProxy';
// import { ObjectUtils } from '../../utils';

export default class SpriteLineProxy extends LineProxy {
  static type = 'SpriteLine';

  constructor(app, params) {
    super(app, params);
    this.isSpriteLine = true;
    this._removed = false;
  }

  createSpriteLine() {
    const { name, id, speed, width, faceCamera, radius, path, glow, ...style } = this.data;
    this.speed = speed;
    this.style = { ...style, map: this.texture, path, width };

    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
    this.glow = glow;
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadSpriteLine() {}

  shouldDeserialize() {}

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    if (data.map && (data.map !== this.map || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        super.load(data.map);
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createSpriteLine();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.node.lineMaterial.uniforms.offset.value.x -=
      (this.speed / 10) * this.node.line.clock.getDelta();
  }
}
