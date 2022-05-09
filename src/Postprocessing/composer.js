/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 15:08:52
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-09 18:09:48
 * @FilePath: \ftthree\src\Postprocessing\composer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';

/**
 * @description 后期处理效果合成器
 */
class Composer {
  constructor(sceneObj) {
    const { scene, camera, renderer } = sceneObj;
    this.sceneObj = sceneObj;
    const renderPass = new RenderPass(scene, camera);
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(renderPass);
  }

  //   /**
  //    * @description 开启指定物体对周边物体的反射
  //    * @param {*} selects - 网格数组，指定反射的网格
  //    * @param {*} opacity -  反射通透率0-1
  //    * @param {*} maxDistance -  反射周边物体的距离
  //    * @param {*} enabled -  -  反射功能是否开启
  //    */
  //   static addReflector(selects, opacity, maxDistance, enabled) {
  //     const { scene, camera, renderer, canvas } = this.sceneObj;
  //     const reflector = new Reflector({ scene, camera, renderer, canvas });
  //     const reflectorPass = reflector.initReflector(selects, opacity, maxDistance, enabled);
  //     this.composer.addPass(reflectorPass);
  //   }
}

export default Composer;
