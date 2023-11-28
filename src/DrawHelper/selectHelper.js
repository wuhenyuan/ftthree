/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-11-27 21:23:02
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-11-27 21:55:45
 * @FilePath: \ftthree\src\DrawHelper\boxHelper.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { BoxHelper, Group } from 'three';

class SelectHelper {
  constructor(scene) {
    this.scene = scene;
    this.group = new Group();
    this.group.name = 'selectGroup';
    this.scene.add(this.group);
  }

  /**
   * @description 选中物体
   * @param {Array} list - 选中物体数组
   */
  addSelectObject(list) {
    for (let i = 0; i < list.length; i += 1) {
      this.group.add(new BoxHelper(list[i]));
    }
  }

  /**
   * @description 清空选中
   */
  clear() {
    this.group.clear();
  }

  /**
   * @description 销毁
   */
  destroy() {
    this.scene.remove(this.group);
  }
}

export default SelectHelper;
