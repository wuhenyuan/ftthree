/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-11-27 21:23:02
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-12-07 15:54:38
 * @FilePath: \ftthree\src\DrawHelper\boxHelper.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { BoxHelper, Color, Group } from 'three';

class SelectHelper {
  /**
   * @description 包围盒选中效果
   * @param {Viewer} viewer - 场景
   */
  constructor(viewer) {
    this.scene = viewer.scene;
    this.name = 'selectHelper';
    this.viewer.animationManager.regist(
      this.name.concat('Update_', '1111'),
      this.update.bind(this)
    );
    this.group = new Group();
    this.group.name = 'selectGroup';
    this.scene.add(this.group);
  }

  /**
   * @description 选中物体
   * @param {Array} list - 选中物体数组
   * @param {string} color -  - 包围盒颜色
   */
  addSelectObject(list, color = '#BBFFFF') {
    for (let i = 0; i < list.length; i += 1) {
      this.group.add(new BoxHelper(list[i], new Color(color)));
    }
  }

  update() {
    if (this.group.children.length > 0) {
      for (let i = 0; i < this.group.children.length; i++) {
        const helper = this.group.children[i];
        helper.update();
      }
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
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat('1111'));
  }
}

export default SelectHelper;
