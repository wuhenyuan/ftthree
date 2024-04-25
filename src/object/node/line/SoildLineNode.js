import { MeshLine, MeshLineMaterial } from 'three.meshline';
import { Mesh, Vector2, Clock, DoubleSide, BufferGeometry, BufferAttribute } from 'three';
import LineNode from '../LineNode';

export default class SoildLineNode extends LineNode {
  static type = 'SoildLine';

  /**
   * @description 贴图道路流动线
   * @param {string} name - 图层名字
   * @param {...any} args
   * @param {number} width - 线宽度
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isSoildLineNode = true;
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
    const { width, polygonOffset, polygonOffsetUnits, polygonOffsetFactor, color } = value;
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
      sizeAttenuation: false,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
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
      const meshLine = new MeshLine();
      meshLine.setGeometry(this.getTemGeometry(value.path));
      this.line = new Mesh(meshLine.geometry, this.lineMaterial);
      this._lineGeometry = this.line.geometry;
      this.line.clock = new Clock();
    }
  }
}
