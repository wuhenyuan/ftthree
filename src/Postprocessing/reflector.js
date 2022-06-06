/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-02 18:41:22
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

/**
 * @description  指定物体对周边环境的镜面反射
 * @param {object}viewer - 场景类
 */
class Reflector {
  /**
   * @description 加入场景反射对象
   * @param {Composer}composer - 后处理效果类
   * @param {Array} selects - 网格数组，指定反射的网格
   */
  static addSelectObject(composer, selects) {
    const effect = composer;
    effect.composerEnabled = true;
    effect.enableSsrPass(true);
    effect.ssrPass.selects = selects;
  }

  /**
   * @description 环境反射距离
   * @param {Composer} composer - 后处理效果类
   * @param {Float} distance - 环境反射距离
   */
  static ssrDistance(composer, distance) {
    const effect = composer;
    effect.composerEnabled = true;
    effect.enableSsrPass(true);
    effect.ssrPass.maxDistance = distance;
  }

  /**
   * @description 环境反射强度
   * @param {Composer} composer - 后处理效果类
   * @param {Float} ssrThickness - 环境反射强度
   */
  static ssrThickness(composer, ssrThickness) {
    const effect = composer;
    effect.composerEnabled = true;
    effect.enableSsrPass(true);
    effect.ssrPass.thickness = ssrThickness;
  }
}

export default Reflector;
