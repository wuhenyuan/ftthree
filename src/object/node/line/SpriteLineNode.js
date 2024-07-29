import { MeshLine, MeshLineMaterial } from 'three.meshline';
import { Mesh, Clock, DoubleSide, AdditiveBlending } from 'three';
import LineNode from '../LineNode';

export default class SpriteLineNode extends LineNode {
  static type = 'SpriteLine';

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
    this.isSpriteLineNode = true;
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
      depthWrite: false,
      blending: AdditiveBlending,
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
      meshLine.setGeometry(super.getTemGeometry(value.path));
      this.line = new Mesh(meshLine.geometry, this.lineMaterial);
      this._lineGeometry = this.line.geometry;
      this.lineMaterial.repeat.set(value.repeat, 1);
      this.line.clock = new Clock();
    }
  }
}
