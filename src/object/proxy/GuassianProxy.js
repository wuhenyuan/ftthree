/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-05-07 15:54:39
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 16:04:02
 * @FilePath: \ftthree\src\object\proxy\TileSetProxy.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Box3 } from 'three';
import BaseProxy from './BaseProxy';
import { ProxyMappingType } from '../../enum';

export default class GuassianProxy extends BaseProxy {
  static type = ProxyMappingType.guassianSplat;

  constructor(app, params) {
    super(app, params);
    this.isGuassianSplat = true;
    this.box = new Box3();
    this._url = null; // 服务路径
    this._removed = false;
    this.signRegistUpdate = false;
    this.isReady = true;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
  }

  /**
   * 加载资源
   *
   * @param {object} data - 数据
   */
  load(data) {
    const { url } = data;
    this._url = url;
    const model = this.app.loader.load(url);
    this.node.model = model;
    this.node.add(model);
    // this.render();
  }

  /**
   * 渲染图层
   *
   * @param {string} url - 资源路径
   */
  render() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.app.animationManager.regist(this.animationKey, () => {
        this.onUpdate();
      });
    }
  }

  /**
   * @description 更新矩阵及位置
   */
  onUpdate() {
    this.node.model.update();
    this.node.model.render();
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
        this.resetProperty('position', data);
        this.resetProperty('rotation', data);
        this.resetProperty('scale',data);
      }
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

  update() {
  }
}
