import { BufferGeometry, BufferAttribute } from 'three';
import BaseNode from './BaseNode';
// import GroupNode  from './GroupNode';

export default class OverlayLineNode extends BaseNode {
  static type = 'OverlayLineNode';

  constructor(...args) {
    super(...args);
    this.isOverlayLineNode = true;
    this.isEntityNode = true;
    this._line = null;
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

  set line(value) {
    this._line = value;
    if (value) {
      this.add(value);
      console.log('lineline', this._line);
      this._isReady = true;
      if (this._line.isGroup) {
        this._line.children.forEach(child => {
          if (child.geometry) {
            // eslint-disable-next-line no-param-reassign, no-proto
            child.raycast = child.geometry.__proto__.raycast;
            child.ignoreBVH = true;
          }
        });
        this._line.ignoreBVH = true;
      } else {
        if (
          !this.line.geometry.attributes.position ||
          !this.line.geometry.attributes.position.count
        ) {
          console.error('Invalid line geometry:', this.line.geometry);
          return;
        }
        // eslint-disable-next-line no-proto
        this._line.raycast = this.line.geometry.__proto__.raycast;
        this._line.ignoreBVH = true;
      }
    }

    // this._line = value;
    // if (value) {
    //   this.add(value);
    //   this._isReady = true;
    //   this._line.childrenraycast = this.line.children[0].geometry.__proto__.raycast;
    //   // this._line.childrenraycast = this.line.geometry.__proto__.raycast;
    //   this._line.ignoreBVH = true;
    // }
  }

  get line() {
    return this._line;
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

  /**
   * 设置/获取线颜色方法
   *
   * @param {number|string|Color3} value - 颜色字段
   */
  set color(value) {
    this._color = value;
    if (value) this.node.color.set(value);
  }

  get color() {
    return this._color;
  }

  get speed() {
    return this._speed;
  }

  /**
   *  设置/获取线速度
   *
   *  @param {number} value - 线强度
   */
  set speed(value) {
    this._speed = value;
    if (this.line.speed) this.line.speed = value;
  }

  get map() {
    return this._map;
  }

  /**
   *  设置/获取线贴图
   *
   *  @param {string} value - 线贴图
   */
  set map(value) {
    this._map = value;
    if (this.line.map) this.line.map = value;
  }

  /**
   *  设置/获取线透明度
   *
   *  @param {number} value - 线强度
   */
  set opacity(value) {
    this._opacity = value;
    if (this.line.opacity) this.line.opacity = value;
  }

  get opacity() {
    return this._opacity;
  }

  /**
   *  设置/获取线贴图重复次数
   */
  set repeat(value) {
    this._repeat = value;
    if (this.line.repeat) this.line.repeat = value;
  }

  get repeat() {
    return this._repeat;
  }

  /**
   *  设置/获取线点位信息
   */
  set path(value) {
    this._path = value;
    if (this.line.path) this.line.path = value;
  }

  get path() {
    return this._path;
  }
}
