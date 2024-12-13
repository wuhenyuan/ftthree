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
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.node.points;
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 设置/获取道路宽度
   */
  set width(value) {
    this.node.style.width = value;
    this.node.lineMaterial.lineWidth = value;
    this.node.lineGeometry.lineWidth = value;

    this.node.lineGeometry.points = this.node.points;
  }

  get width() {
    return this.node.style.width;
  }

  /**
   * 设置/获取弧度数组
   */
  set radius(value) {
    this.node.style.radius = value || [];
    this.node.lineGeometry.radius = value || [];
    this.node.lineGeometry.points = this.node.points;
  }

  get radius() {
    return this.node.style.radius;
  }

  /**
   * 设置/获取坐标数组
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

  get path() {
    return this.node.style.path;
  }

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

  get colorMax() {
    return this._colorMax;
  }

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

  get colorMin() {
    return this._colorMin;
  }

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

  get valueMax() {
    return this._valueMax;
  }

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
