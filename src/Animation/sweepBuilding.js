/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-03-10 15:22:32
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-15 15:52:30
 * @FilePath: \ftthreev3\ftthree\src\Animation\explodeLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Clock } from 'three';

class SweepBuilding {
  constructor(viewer, options) {
    this.exSpeed = null;
    this.name = 'sweepBuilding';
    this.clock = new Clock();
    this.viewer = viewer;
    // let time = 0;
    this.id = 111;
    Object.assign(this, options);
  }

  setCityMaterial() {}

  update() {}

  /**
   * @description  开启或关闭，布尔值，true开启科技风格和扫光，false恢复原材质和关闭扫光。
   * @param {boolean} bool - 是否开启
   */
  enabled(bool) {
    this.shaderMaterial.uniforms.u_r.value = this.thickness;
    if (bool === true) {
      // 开启动画
      this.viewer.animationManager.regist(
        this.name.concat('Update_', this.id),
        this.update.bind(this)
      );
    } else {
      this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
    }
  }

  /**
   * @description 销毁动效
   */
  destroy() {
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default SweepBuilding;
