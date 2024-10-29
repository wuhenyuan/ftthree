import { MeshLine, MeshLineMaterial } from 'three.meshline';
import {
  Mesh,
  Vector2,
  Clock,
  DoubleSide,
  BufferGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  Vector3
} from 'three';
import LineNode from '../LineNode';

export default class CurveLineNode extends LineNode {
  static type = 'CurveLine';

  /**
   * @description
   * @param {string} name - 图层名字
   * @param {...any} args
   * @param {number} width - 线宽度
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isCurveLineNode = true;
    this._curveline = null;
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

  getCurveLineTemGeometry(path, subdivide) {
    const vectorArray = [];
    const finalPoints = [];
    for (let i = 0; i < path.length; i += 3) {
      const vector = new Vector3(path[i], path[i + 1], path[i + 2]);
      vectorArray.push(vector);
    }

    const curve = new CatmullRomCurve3(vectorArray);
    const points = path.length ? curve.getPoints(subdivide) : [];

    for (let i = 0; i < points.length; i += 1) {
      finalPoints.push([points[i].x, points[i].y, points[i].z]);
    }
    // const geometry = new BufferGeometry().setFromPoints(finalPoints.flat());
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(finalPoints.flat()), 3));

    return geometry;
  }

  initMaterial(value) {
    const {
      curveLineColor,
      curveLineWidth,
      width,
      polygonOffset,
      polygonOffsetUnits,
      polygonOffsetFactor,
      color
    } = value;
    this.lineMaterial = new MeshLineMaterial({
      useMap: false,
      color,
      opacity: 1,
      dashArray: 0,
      dashOffset: 0,
      dashRatio: 0.5,
      lineWidth: width,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      sizeAttenuation: true,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });

    this.curveLineMaterial = new MeshLineMaterial({
      useMap: false,
      opacity: 1,
      dashArray: 0,
      dashOffset: 0,
      dashRatio: 0.5,
      lineWidth: curveLineWidth,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      sizeAttenuation: true,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0,
      color: curveLineColor
    });
  }

  get resolution() {
    return this._resolution;
  }

  set resolution(value) {
    this._resolution = new Vector2(...value);
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);
      const meshSoildLine = new MeshLine();
      meshSoildLine.setGeometry(this.getTemGeometry(value.path));
      this.line = new Mesh(meshSoildLine.geometry, this.lineMaterial);
      this.lineGeometry = this.line.geometry;
      this.line.clock = new Clock();

      const meshCurveLine = new MeshLine();
      meshCurveLine.setGeometry(this.getCurveLineTemGeometry(value.path, value.subdivide));
      this.curveLine = new Mesh(meshCurveLine.geometry, this.curveLineMaterial);
      this.curveLineGeomtry = this.curveLine.geometry;
    }
  }

  set curveLine(value) {
    this._curveLine = value;
    if (value) {
      this.add(value);
      this._isReady = true;
      // eslint-disable-next-line no-proto
      this._curveLine.raycast = this._curveLine.geometry.__proto__.raycast;
      this._curveLine.ignoreBVH = true;
    }
  }

  get curveLine() {
    return this._curveLine;
  }

  get curveLineGeomtry() {
    return this._curveLineGeomtry;
  }

  set curveLineGeomtry(value) {
    this._curveLineGeomtry = value;
  }

  //   /**
  //    * 设置/获取线颜色方法
  //    *
  //    * @param {number|string|Color3} value - 颜色字段
  //    */
  //   set color(value) {
  //     this._color = value;
  //     if (value) this.node.color.set(value);
  //   }

  //   get color() {
  //     return this._color;
  //   }
}
