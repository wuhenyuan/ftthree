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

  constructor() {
    super();
    this.isGuassianNode = true;
    this._model = null;
    this.boxLocal = new Box3(); // 包围盒
    ObjectUtils.utilsGetBoxLocal(this);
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

  get model() {
    return this._model;
  }

  set position(value) {
   this._rotation = [];
  }

  get position() {
    return this.model;
  }

  set rotation(value) {
    this._rotation = [];
  }

  get rotation() {
    return this.model;
  }

  set scale(value) {
    this._scale = value;

  }

  get scale() {
    return this.model;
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

