/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-02-02 11:19:21
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 21:04:13
 * @FilePath: \ftthree\src\object\light\baseLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { AmbientLight } from 'three';
import { BaseUtils, MathTool } from '../../utils';

class AmbientLightNode extends AmbientLight {
  /**
   * @description 环境光
   * @param {number} color -  - 颜色[color=0xffffff]
   * @param {number} intensity - 强度[intensity=1]
   * @param {number} name
   * @param {number} id
   * @param {number} uuid
   */
  // eslint-disable-next-line no-useless-constructor
  constructor(color, intensity, name, id, uuid) {
    super(color, intensity);

    /**
     * @description 名称
     */
    this.name = BaseUtils.parseValue(name, '');

    /**
     * @description 索引id
     */
    this.id = BaseUtils.parseValue(id, MathTool.generateUUID());

    /**
     * @description 索引uuid
     */
    this.uuid = uuid || MathTool.generateUUID();

    /**
     * @description 显示/隐藏灯光
     * @description
     */
    this.show = this.visible;
    return this;
  }

  set id(value) {
    this.id = value;
  }

  get id() {
    return this.id;
  }

  set uuid(value) {
    this.uuid = value;
  }

  get uuid() {
    return this.uuid;
  }
}

export default AmbientLightNode;
