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
   * 设置/获取是否朝向镜头（启用 billboarding）
   * @param {boolean|number} value - 是否朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.style.path;
  }

  /**
   * @returns {number} 是否朝向镜头（0 或 1）
   */
  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 设置/获取曲线路径细分段数（影响曲线平滑程度）
   * @param {number} value - 分段数量
   */
  set subdivide(value) {
    this.style.subdivide = value || 200;
    this.path = this.style.path; // 更新路径
  }

  /**
   * @returns {number} 曲线路径细分段数
   */
  get subdivide() {
    return this.style.subdivide || 200;
  }

  /**
   * 设置曲线路径颜色
   * @param {string|THREE.Color} value - 颜色字符串或 THREE.Color 实例
   */
  set curveLineColor(value) {
    if (value) {
      this.node.style.curveLineColor = value;
      this.node.curveLineMaterial.color.set(value);
    }
  }

  /**
   * @returns {string|THREE.Color} 曲线路径颜色
   */
  get curveLineColor() {
    return this.node.style.curveLineColor;
  }

  /**
   * 设置是否显示实线段
   * @param {boolean} value - 是否显示
   */
  set soildLineVisible(value) {
    this.node.style.soildLineVisible = value;
    this.node.line.visible = value;
  }

  /**
   * @returns {boolean} 是否显示实线段
   */
  get soildLineVisible() {
    return this.node.style.soildLineVisible;
  }

  /**
   * 设置是否显示曲线段
   * @param {boolean} value - 是否显示
   */
  set curveLineVisible(value) {
    this.node.style.curveLineVisible = value;
    this.node.curveLine.visible = value;
  }

  /**
   * @returns {boolean} 是否显示曲线段
   */
  get curveLineVisible() {
    return this.node.style.curveLineVisible;
  }

  /**
   * 设置路径坐标数组
   * @param {Array<number>} value - 坐标数组（扁平化，例如 [x1, y1, z1, x2, y2, z2, ...]）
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

  /**
   * @returns {Array<number>} 当前路径坐标数组
   */
  get path() {
    return this.style.path;
  }

  /**
   * 设置曲线路径的宽度
   * @param {number} value - 路径宽度
   */
  set curveLineWidth(value) {
    this.node.style.curveLineWidth = value;
    this.node.curveLineMaterial.lineWidth = value;
    this.node.curveLineGeomtry.lineWidth = value;
  }

  /**
   * @returns {number} 曲线路径的宽度
   */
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
