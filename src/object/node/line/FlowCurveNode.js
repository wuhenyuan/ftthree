import { MeshLine, MeshLineMaterial } from 'three.meshline';
import {
  BufferAttribute,
  BufferGeometry,
  QuadraticBezierCurve3,
  CatmullRomCurve3,
  Mesh,
  Clock,
  DoubleSide
} from 'three';
import LineNode from '../LineNode';

const _curve = new QuadraticBezierCurve3();
const _curve2 = new CatmullRomCurve3();

export default class FlowCurveNode extends LineNode {
  static type = 'FlowCurve';

  /**
   * @description 贴图道路流动线
   * @param {string} name - 图层名字
   * @param {number} speed - 流动速度
   * @param {number} width - 线宽度
   * @param {string} map - 贴图路径
   * @param {Array} path - 道路坐标数组
   * @param {number} opacity - 道路透明度
   * @param {...any} args
   * @param {number} repeat - 道路贴图重复次数
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isFlowCurveNode = true;
    this._spriteline = null;
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }

  getTemGeometry(path) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(path), 3));
    return geometry;
  }

  initMaterial(value) {
    const { width, polygonOffset, polygonOffsetUnits, polygonOffsetFactor, color, opacity, map } =
      value;
    this.lineMaterial = new MeshLineMaterial({
      map,
      color,
      opacity,
      useMap: true,
      lineWidth: width,
      sizeAttenuation: false,
      transparent: true,
      depthTest: true,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });
  }

  getPoints(path, subdivide) {
    if (path.length <= 6) return path;
    _curve.v0.fromArray(path, 0);
    _curve.v1.fromArray(path, 3);
    _curve.v2.fromArray(path, 6);
    // eslint-disable-next-line no-param-reassign
    if (subdivide < 2) subdivide = 2;
    const points = _curve.getPoints(subdivide);
    const result = [];
    for (let i = 0; i < points.length; i++) {
      points[i].toArray(result, i * 3);
    }
    this.points = points;
    this._curve = _curve2;
    this._subdivide = subdivide;
    return result;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);
      const meshLine = new MeshLine();
      meshLine.setGeometry(this.getTemGeometry(value.path));
      this.line = new Mesh(meshLine.geometry, this.lineMaterial);
      this._lineGeometry = this.line.geometry;
      this.lineMaterial.repeat.set(value.repeat, 1);
      this.line.clock = new Clock();
    }
  }
}
