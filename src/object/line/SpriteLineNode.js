import { MeshLine, MeshLineMaterial } from 'three.meshline';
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
}
