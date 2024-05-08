/*
 * @Author: xiejiahao john@frontop.cn
 * @Date: 2024-04-25 16:18:33
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-07 18:17:53
 * @FilePath: \ftthree\src\object\node\TileSetNode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import BaseNode from './BaseNode';

export default class TileSetNode extends BaseNode {
  static type = 'TileSet';

  constructor() {
    super();
    this.isTileSetNode = true;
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

  /**
   *  设置/获取对象是否接受阴影
   */
    get receiveShadow() {
      return this._receiveShadow;
    }

    set receiveShadow(value) {
      this._receiveShadow = value;
    }
}

