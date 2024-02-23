/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-20 21:08:00
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 21:51:18
 * @FilePath: \ftthree\src\Object\Light\HemisphereLightNode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Color, HemisphereLight, HemisphereLightHelper } from 'three';
import { BaseUtils, MathTool } from '../../utils';

class HemisphereLightNode extends HemisphereLight {
  /**
   * @description 半球光
   * @param {string} skyColor - 天空颜色
   * @param {string} groundColor - 地面颜色
   * @param {number} intensity - 强度
   * @returns
   */
  constructor(skyColor, groundColor, intensity, name, id, uuid) {
    super(skyColor, intensity);
    this.groundColor = new Color(groundColor !== undefined ? groundColor : 0xffffff);
    /**
     * @description 是否显示辅助线
     * @param {boolean}
     */
    this.isHelper = false;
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
     *@description 显示/隐藏 辅助线
     */
    this.isHelper = false;
    /**
     * @description 显示/隐藏灯光
     * @description
     */
    this.show = this.visible;
    return this;
  }

  set isHelper(value) {
    if (value) {
      this.helper = new HemisphereLightHelper(this, 5);
      this.helper.visible = this.isHelper;
      this.add(this.helper);
    } else {
      this.remove(this.helper);
    }
  }

  get isHelper() {
    return this._isHelper;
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

export default HemisphereLightNode;
