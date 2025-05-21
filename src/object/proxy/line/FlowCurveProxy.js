import LineProxy from '../LineProxy';
// import { ObjectUtils } from '../../utils';

export default class FlowCurveProxy extends LineProxy {
  static type = 'FlowCurve';

  constructor(app, params) {
    super(app, params);
    this.isFlowCurve = true;
    this._removed = false;
  }

  /**
   * 设置是否朝向镜头（billboard 模式），并更新相关材质与几何属性
   * @param {boolean|number} value - 是否朝向镜头（true/1 表示启用）
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.style.path;
  }

  /**
   * 获取是否朝向镜头
   * @returns {number} 0 或 1，表示是否启用朝向镜头
   */
  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 设置路径坐标数组，并更新几何体点位（根据细分程度）
   * @param {Array<number>} value - 扁平坐标数组，例如 [x1, y1, z1, x2, y2, z2, ...]
   */
  set path(value) {
    this.style.path = value || [];
    this.node.lineGeometry.points = this.node.getPoints(value, this.subdivide);
  }

  /**
   * 获取路径坐标数组
   * @returns {Array<number>} 当前路径坐标数组
   */
  get path() {
    return this.style.path;
  }

  /**
   * 设置路径细分段数（用于控制平滑度）
   * @param {number} value - 段数（一般为正整数）
   */
  set subdivide(value) {
    this.style.subdivide = value || 0;
    this.node.lineGeometry.points = this.node.getPoints(this.path, value);
  }

  /**
   * 获取路径细分段数
   * @returns {number} 当前设置的细分段数
   */
  get subdivide() {
    return this.style.subdivide;
  }

  createFlowCurve() {
    const { name, id, speed, width, faceCamera, radius, path, subdivide, glow, ...style } =
      this.data;
    this.speed = speed;
    this.style = { ...style, map: this.texture, path, width };
    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
    this.glow = glow;
    this.subdivide = subdivide;
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.node.lineGeometry.points = this.node.getPoints(path, subdivide);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadFlowCurve() {}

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
          this.createFlowCurve();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.node.lineMaterial.uniforms.offset.value.x -= this.speed * this.node.line.clock.getDelta();
  }
}
