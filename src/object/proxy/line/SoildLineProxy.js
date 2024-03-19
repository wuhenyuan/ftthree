import LineProxy from '../LineProxy';
// import { ObjectUtils } from '../../utils';

export default class SoildLineProxy extends LineProxy {
  static type = 'SoildLine';

  constructor(app, params) {
    super(app, params);
    this.isSoildLineProxy = true;
    this._removed = false;
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.style.path;
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  createSoildLine() {
    const { name, id, width, path, radius, ...style } = this.data;
    this.style = { ...style, path, width };
    this.width = width;
    this.radius = radius || [];
    this.faceCamera = 1;
    this.path = path;
    this.node.resolution = this.app.size;
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
  }

  loadSoildLine() {}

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
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createSoildLine();
        }
      }
    }
  }
}
