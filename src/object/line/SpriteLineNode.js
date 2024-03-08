import { MeshLine, MeshLineMaterial } from 'three.meshline';
import { BufferAttribute, BufferGeometry, RepeatWrapping, Mesh, Clock, DoubleSide } from 'three';
import LineNode from '../node/LineNode';

export default class SpriteLineNode extends LineNode {
  static type = 'SpriteLine';

  static isReady = false; // 加载完成后设置true
  /**
   * @description 贴图道路流动线
   * @param {string} name - 图层名字
   * @param {number} speed - 流动速度
   * @param {number} width - 线宽度
   * @param {string} map - 贴图路径
   * @param {Array} path - 道路坐标数组
   * @param {number} opacity - 道路透明度
   * @param {number} repeat - 道路贴图重复次数
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isSpriteLineNode = true;
    this.isEntityNode = true;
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

  set line(value) {
    this._line = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get line() {
    return this._line;
  }

  getColor(color) {
    return (color && color.startsWith('#')) || color.startsWith('rgba') ? color : `#${color}`;
  }

  get lineGeometry() {
    return this._lineGeometry;
  }

  set lineGeometry(value) {
    this._lineGeometry = value;
  }

  get lineMaterial() {
    return this._lineMaterial;
  }

  set lineMaterial(value) {
    this._lineMaterial = value;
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
      color: this.getColor(color),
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
