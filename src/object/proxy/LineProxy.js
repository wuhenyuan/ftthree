import { RepeatWrapping } from 'three';
import BaseProxy from './BaseProxy';
import { ObjectUtils, BaseUtils } from '../../utils';

export default class LineProxy extends BaseProxy {
  static type = 'Line';

  constructor(app, params) {
    super(app, params);
    this.isLine = true; // 标识
    this._color = '0x15f0f5';
    this._speed = 0.2;
    this._repeat = 1;
    this._path = [1, 0, 0, -1, 0, 0];
    this._map = null;
    this._opacity = 1;
  }

  get line() {
    return this.node.line;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;
    this.node.style = value;
  }

  /**
   * 加载资源
   *
   * @param map
   * @param type
   */
  async load(map, type = 'map') {
    this[`_${type}`] = map;

    this.texture = await this.app.loader.load(map);
    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }

    this.texture.wrapS = RepeatWrapping;
    this.texture.wrapT = RepeatWrapping;
    this.texture.anisotropy = 16;
    if (this.node.line) {
      this.node.lineMaterial.uniforms.map.value = this.texture;
      this.style[this[`_${type}`]] = map;
    }
  }

  /**
   * 设置/获取资源路径
   */
  set map(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get map() {
    return this._map;
  }

  /**
   * 设置/获取道路宽度
   */
  set width(value) {
    this.node.style.width = value;
    this.node.lineMaterial.lineWidth = value;
    this.node.lineGeometry.lineWidth = value;

    this.node.lineGeometry.points = this.isFlowCurve
      ? this.node.getPoints(this.path, this.subdivide)
      : this.node.style.path;
  }

  get width() {
    return this.node.style.width;
  }

  /**
   * 设置/获取速度
   */
  set speed(value) {
    this._speed = value;
    if (this.node.style) this.node.style.speed = value;
  }

  get speed() {
    return this._speed;
  }

  /**
   * 设置/获取弧度数组
   */
  set radius(value) {
    this.node.style.radius = value || [];
    this.node.lineGeometry.radius = value || [];
    this.node.lineGeometry.points = this.node.style.path;
  }

  get radius() {
    return this.node.style.radius;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this.node.style.path = value || [];
    this.node.lineGeometry.points = value || [];
  }

  get path() {
    return this.node.style.path;
  }

  /**
   * 设置/获取颜色
   */
  set color(value) {
    if (value) {
      this.node.style.color = value;
      this.node.lineMaterial.color.set(value);
    }
  }

  get color() {
    return this.node.style.color;
  }

  /**
   * 设置/获取平铺数量
   */
  set repeat(value) {
    this.node.style.repeat = value;
    this.node.lineMaterial.repeat.set(value || 1, 1);
  }

  get repeat() {
    return this.node.style.repeat;
  }

  /**
   * 设置/获取透明度
   */
  set opacity(value) {
    this.node.style.opacity = value;
    this.node.lineMaterial.opacity = value;
  }

  get opacity() {
    return this.node.style.opacity;
  }

  get glow() {
    return this._glow;
  }

  /**
   * @description 设置/获取对象是否泛光
   * @param {boolean} value - 是否泛光
   */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    if (!this.app.EffectManager._passes.bloomPass?.bloomEffect) return;
    if (_value) {
      this.node.traverse(el => {
        if (!el.ignoreTraverse)
          // this.app.EffectManager._passes.bloomPass.bloomEffect.selection.add(el);
        el.layers.enable(1);
      });
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse)  el.layers.set(0);
          // this.app.EffectManager._passes.bloomPass.bloomEffect.selection.delete(el);
      });
    }
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.style.path;
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 获取线路径点
   */
  generatePath() {
    if (this.line && this.line.geometry && this.line.geometry.isMeshLine) {
      const { positions } = this.line.geometry;
      const l = positions.length / 6;
      const path = [];
      for (let i = 0; i < l; i++) {
        path.push(positions[i * 6], positions[i * 6 + 1], positions[i * 6 + 2]);
      }
      ObjectUtils.utilsPathToWorld(path, this.node.position.toArray());

      return path;
    }
    return null;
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
}
