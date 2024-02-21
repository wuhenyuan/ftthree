/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-02-02 11:19:21
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 21:04:13
 * @FilePath: \ftthree\src\object\light\baseLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { AmbientLight } from 'three';

class AmbientLightNode extends AmbientLight {
  /**
   * @description 环境光
   * @param {number} color -  - 颜色[color=0xffffff]
   * @param {number} intensity - 强度[intensity=1]
   */
  // eslint-disable-next-line no-useless-constructor
  constructor(color, intensity) {
    super(color, intensity);
    this.name = 'ambientLight';
    /**
     * @description 索引
     */
    this.index = this.uuid;

    /**
     * @description 显示/隐藏灯光
     * @description
     */
    this.show = this.visible;
    return this;
  }
}

export default AmbientLightNode;
