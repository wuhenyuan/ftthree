import LineProxy from '../LineProxy';
import { ObjectUtils } from '../../../utils';

export default class CurveLineProxy extends LineProxy {
  static type = 'CurveLine';

  constructor(app, params) {
    super(app, params);
    this.isCurveLine = true;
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

  /**
   * 设置/获取细分程度
   */
  set subdivide(value) {
    this.style.subdivide = value || 200;
    this.path = this.style.path; // 更新路径
  }

  get subdivide() {
    return this.style.subdivide || 200;
  }

  /**
   * 设置/获取颜色
   */
  set curveLineColor(value) {
    if (value) {
      this.node.style.curveLineColor = value;
      this.node.curveLineMaterial.color.set(value);
    }
  }

  get curveLineColor() {
    return this.node.style.curveLineColor;
  }

  set soildLineVisible(value) {
    this.node.style.soildLineVisible = value;
    this.node.line.visible = value;
  }

  get soildLineVisible() {
    return this.node.style.soildLineVisible;
  }

  set curveLineVisible(value) {
    this.node.style.curveLineVisible = value;
    this.node.curveLine.visible = value;
  }

  get curveLineVisible() {
    return this.node.style.curveLineVisible;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this.style.path = value || [];
    this.node.lineGeometry.points = value || [];
    if (value.length >= 9) {
      this.node.curveLineGeomtry.points =
        this.node.getCurveLineTemGeometry(value, this.subdivide).attributes.position.array || [];
    } else {
      this.node.curveLineGeomtry.points = [];
    }
  }

  get path() {
    return this.style.path;
  }

  /**
   * 设置/获取道路宽度
   */
  set curveLineWidth(value) {
    this.node.style.curveLineWidth = value;
    this.node.curveLineMaterial.lineWidth = value;
    this.node.curveLineGeomtry.lineWidth = value;
  }

  get curveLineWidth() {
    return this.node.style.curveLineWidth;
  }

  createSoildLine() {
    const {
      name,
      id,
      width,
      path,
      radius,
      subdivide,
      curveLineVisible,
      soildLineVisible,
      ...style
    } = this.data;
    this.style = { ...style, path, width, subdivide };
    this.divisions = subdivide;
    this.width = width;
    this.radius = radius || [];
    this.faceCamera = 1;
    this.path = path;
    this.curveLineVisible = curveLineVisible;
    this.soildLineVisible = soildLineVisible;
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

  /**
   * 获取线路径点
   */
  generatePath() {
    let pos;
    if (
      !this.node.curveLine.geometry.positions.length > 0 &&
      this.node.line.geometry.positions.length > 0
    ) {
      const { positions } = this.node.line.geometry;
      pos = positions;
    } else {
      const { positions } = this.node.curveLine.geometry;
      pos = positions;
    }
    const l = pos.length / 6;
    const path = [];
    for (let i = 0; i < l; i++) {
      path.push(pos[i * 6], pos[i * 6 + 1], pos[i * 6 + 2]);
    }
    ObjectUtils.utilsPathToWorld(path, this.node.position.toArray());

    return path;
  }
}
