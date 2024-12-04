/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-04-25 16:18:33
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-07 18:17:53
 * @FilePath: \ftthree\src\object\node\TileSetNode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Box3 } from 'three';
import BaseNode from './BaseNode';
import { ObjectUtils } from '../../utils';

export default class GuassianNode extends BaseNode {
  static type = 'GuassianSplat';

  static isReady = false; // 加载完成后设置true

  constructor() {
    super();
    this.isGuassianNode = true;
    this._model = null;
    this.boxLocal = new Box3(); // 包围盒
    // ObjectUtils.utilsGetBoxLocal(this);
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

  set model(value) {
    this._model = value;
    const model = value;

    if (model) {
      this.add(model);
      // 默认模型都投射阴影和接受阴影
      this.castShadow = true;
      this.receiveShadow = true;
      this._isReady = true;
      ObjectUtils.utilsSetBoxLocal(this);
    }
  }

  async setSplatTreeToBoxLocal() {
    if (!this.model.splatMesh.getSplatTree()) await this.model.splatMesh.buildSplatTree();
    const sceneMin = this.model.splatMesh.getSplatTree().subTrees[0].sceneMin.clone();
    const sceneMax = this.model.splatMesh.getSplatTree().subTrees[0].sceneMax.clone();

    const scaledMin = sceneMin.multiply(this.scale);
    const scaledMax = sceneMax.multiply(this.scale);

    this.boxLocal.min = scaledMin;
    this.boxLocal.max = scaledMax;
  }

  get model() {
    return this._model;
  }

  set boxLocal(value) {
    this._boxLocal = value;
  }

  get boxLocal() {
    return this._boxLocal;
  }

  removeFromParent() {
    super.removeFromParent();
    this._model = null;
  }
}

