/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-05-07 15:54:39
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 16:04:02
 * @FilePath: \ftthree\src\object\proxy\TileSetProxy.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Box3, Color } from 'three';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';

export default class PointCloudProxy extends BaseProxy {
  static type = ProxyMappingType.pointCloud;

  constructor(app, params) {
    super(app, params);
    this.isPointCloud = true;
    this.box = new Box3();
    this._url = null; // 服务路径
    this._pointSize = null; // 比例
    this._removed = false;
    this.signRegistUpdate = false;
    this._pointColor = 0xfffb00;
    this._isVertexColors = true;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
  }

  /**
   * 加载资源
   *
   * @param {object} data - 数据
   */
  async load(data) {
    const { url, pointSize, pointColor, isVertexColors } = data;
    this._url = url;
    const p = await this.app.loader.load(url);
    this.node.add(p);

    this.pointSize = pointSize;
    this.pointColor = pointColor;
    this.isVertexColors = isVertexColors;
    console.log('pointCloud', p);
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
    if (data.url && (data.url !== this.url || !this.node)) {
      this.createNode(data);
      if (this.node) {
        this.load({ ...data });
        super.deserialize(data);
      }
    } else {
      data.error?.(this);
    }
  }

  /**
   * 创建node
   *
   * @param data
   * @param {string} data.type - node类型
   */
  createNode(data) {
    const node = this.objects.createNode(data.type);
    this.node = node;
  }

  /**
   * @description 设置/获取3dtiles资源路径
   * @param {string}  value - 资源路径
   */
  set url(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get url() {
    return this._url;
  }

  /**
   * @description 设置点的尺寸，并更新材质大小。
   * @param {number} value - 点的像素大小。
   */
  set pointSize(value) {
    this._pointSize = value;
    this.node.children[0].material.size = value;
  }

  get pointSize() {
    return this._pointSize || this.node.children[0].material.size;
  }

  get pointColor() {
    return this._pointColor;
  }

  /**
   * @description 设置点的颜色（非顶点颜色模式下生效）。
   * @param {THREE.Color | string | number} value - 颜色值，可为 THREE.Color 实例、颜色字符串或十六进制数。
   */
  set pointColor(value) {
    this._pointColor = new Color(value); // 确保是 THREE.Color 实例
    if (!this._isVertexColors) {
      this.node.children[0].material.color.set(this._pointColor); // 仅在非顶点颜色模式下更新颜色
      this.node.children[0].material.needsUpdate = true;
    }
  }

  get isVertexColors() {
    return this._isVertexColors;
  }

  /**
   * @description 设置是否启用顶点颜色，并同步更新材质。
   * @param {boolean} value - 是否启用顶点颜色。
   */
  set isVertexColors(value) {
    const { material } = this.node.children[0];
    material.vertexColors = value;

    if (value) {
      // 开启顶点颜色时，确保 material.color 不影响结果
      material.color.set(0xffffff);
    } else {
      // 关闭顶点颜色时，恢复用户设置的颜色
      material.color.set(this._pointColor);
    }

    material.needsUpdate = true;
    this._isVertexColors = value;
  }
}
