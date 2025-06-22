import { BufferAttribute } from 'three';
import LineProxy from '../LineProxy';
// import { ObjectUtils } from '../../utils';

export default class PathPointHeatMapProxy extends LineProxy {
  static type = 'PathPointHeatMap';

  constructor(app, params) {
    super(app, params);
    this.isPathPointHeatMap = true;
    this._removed = false;
    this._colorMax = '#FF6000';
    this._colorMin = '#009acf';
    this._valueMax = 1000;
    this._valueMin = 0;
  }

  /**
   * 设置是否朝向镜头（billboard 模式），并更新材质与几何体数据
   * @param {boolean|number} value - 是否朝向镜头（1 表示启用）
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.node.points;
  }

  /**
   * 获取是否朝向镜头
   * @returns {number} 0 或 1
   */
  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 设置道路宽度，并更新相关材质与几何体属性
   * @param {number} value - 道路宽度（线宽）
   */
  set width(value) {
    this.node.style.width = value;
    this.node.lineMaterial.lineWidth = value;
    this.node.lineGeometry.lineWidth = value;
    this.node.lineGeometry.points = this.node.points;
  }

  /**
   * 获取道路宽度
   * @returns {number} 当前设置的线宽
   */
  get width() {
    return this.node.style.width;
  }

  /**
   * 设置每个点对应的半径数组
   * @param {number[]} value - 半径数组
   */
  set radius(value) {
    this.node.style.radius = value || [];
    this.node.lineGeometry.radius = value || [];
    this.node.lineGeometry.points = this.node.points;
  }

  /**
   * 获取半径数组
   * @returns {number[]} 当前半径数组
   */
  get radius() {
    return this.node.style.radius;
  }

  /**
   * 设置路径点数组并提取坐标信息（更新 points）
   * @param {{ posittion: number[] }[]} data - 包含 posittion 字段的路径点数组
   */
  set path(data) {
    const positions = [];
    data.forEach(point => {
      const { posittion } = point;
      positions.push(...posittion);
    });
    this.node.points = positions || [];
    this.node.lineGeometry.points = positions || [];
  }

  /**
   * 获取路径坐标数组
   * @returns {Array} 当前路径数据（注意返回的是原始 style.path，而非处理后的点位）
   */
  get path() {
    return this.node.style.path;
  }

  /**
   * 设置颜色映射中的最大颜色值，并更新顶点颜色属性
   * @param {string|number[]} value - 最大颜色（颜色字符串或 RGB 数组）
   */
  set colorMax(value) {
    this._colorMax = value;
    this.node.vertexColors = this.node.generateExtendedColors(
      this.path,
      this.valueMin,
      this.valueMax,
      this.colorMin,
      this.colorMax
    );
    this.node.lineGeometry.setAttribute(
      'color',
      new BufferAttribute(new Float32Array(this.node.vertexColors), 3)
    );
  }

  /**
   * 获取颜色映射的最大颜色值
   * @returns {string|number[]} 最大颜色
   */
  get colorMax() {
    return this._colorMax;
  }

  /**
   * 设置颜色映射中的最小颜色值，并更新顶点颜色属性
   * @param {string|number[]} value - 最小颜色（颜色字符串或 RGB 数组）
   */
  set colorMin(value) {
    this._colorMin = value;
    this.node.vertexColors = this.node.generateExtendedColors(
      this.path,
      this.valueMin,
      this.valueMax,
      this.colorMin,
      this.colorMax
    );
    this.node.lineGeometry.setAttribute(
      'color',
      new BufferAttribute(new Float32Array(this.node.vertexColors), 3)
    );
  }

  /**
   * 获取颜色映射的最小颜色值
   * @returns {string|number[]} 最小颜色
   */
  get colorMin() {
    return this._colorMin;
  }

  /**
   * 设置值域最大值，用于顶点颜色计算
   * @param {number} value - 值域最大值
   */
  set valueMax(value) {
    this._valueMax = value;
    this.node.vertexColors = this.node.generateExtendedColors(
      this.path,
      this.valueMin,
      this.valueMax,
      this.colorMin,
      this.colorMax
    );
    this.node.lineGeometry.setAttribute(
      'color',
      new BufferAttribute(new Float32Array(this.node.vertexColors), 3)
    );
  }

  /**
   * 获取值域最大值
   * @returns {number} 当前最大值
   */
  get valueMax() {
    return this._valueMax;
  }

  /**
   * 设置值域最小值，用于顶点颜色计算
   * @param {number} value - 值域最小值
   */
  set valueMin(value) {
    this._valueMin = value;
    this.node.vertexColors = this.node.generateExtendedColors(
      this.path,
      this.valueMin,
      this.valueMax,
      this.colorMin,
      this.colorMax
    );
    this.node.lineGeometry.setAttribute(
      'color',
      new BufferAttribute(new Float32Array(this.node.vertexColors), 3)
    );
  }

  /**
   * 获取值域最小值
   * @returns {number} 当前最小值
   */
  get valueMin() {
    return this._valueMin;
  }

  createPathPointHeatMap() {
    const { name, id, valueMin, valueMax, colorMin, colorMax, width, path, radius, ...style } =
      this.data;
    this.style = { ...style, path, width, valueMin, valueMax, colorMin, colorMax };
    this.radius = radius || [];
    this.faceCamera = 1;
    this.path = path;
    this.valueMin = valueMin;
    this.valueMax = valueMax;
    this.colorMin = colorMin;
    this.colorMax = colorMax;
    this.width = width;
    this.node.resolution = this.app.size;
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
  }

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
          this.createPathPointHeatMap();
        }
      }
    }
  }
}
