/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-20 21:08:00
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 21:51:18
 * @FilePath: \ftthree\src\Object\Light\HemisphereLightNode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Color, HemisphereLight } from 'three';
import NodeMixin from '../node/NodeMixin';

class HemisphereLightNode extends NodeMixin(HemisphereLight) {
  static ignoreRaycast = true; // 灯光不需要射线检测

  static type = 'HemisphereLight';

  /**
   * @description 半球光
   * @param {string} skyColor - 天空颜色
   * @param {string} groundColor - 地面颜色
   * @param {number} intensity - 强度
   * @returns
   */
  constructor(skyColor, groundColor, intensity) {
    super(skyColor, intensity);
    this.isLightNode = true; // 灯标识
    this.HemisphereLightNode = true; // 环境光标识
    
    this.skyColor = new Color(groundColor !== undefined ? groundColor : 0xffffff);
    this.groundColor = new Color(groundColor !== undefined ? groundColor : 0xffffff);

    
    return this;
  }

  
}

export default HemisphereLightNode;
