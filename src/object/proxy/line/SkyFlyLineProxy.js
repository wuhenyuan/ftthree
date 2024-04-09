import LineProxy from '../LineProxy';
// import { ObjectUtils } from '../../utils';

export default class SkyFlyLineProxy extends LineProxy {
  static type = 'SkyFlyLine';

  constructor(app, params) {
    super(app, params);
    this.isSkyFlyLineProxy = true;
    this._removed = false;
  }

   createSkyFlyLine() {
    const { name, id, speed, width, faceCamera, radius, path, ...style } = this.data;
    this.speed = speed;
    // 创建mesh对象，并且添加到layer
    this.style = { ...style, map: this.texture, path, width };
    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    // 注册动画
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
        await super.load(data.map);
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createSkyFlyLine();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.node.lineMaterial.uniforms.offset.value.x -= this.speed * this.node.line.clock.getDelta();
  }
}
