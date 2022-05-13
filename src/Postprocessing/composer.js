/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 15:08:52
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-12 16:45:21
 * @FilePath: \ftthree\src\Postprocessing\composer.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass';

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
    this.composer.addPass(new ShaderPass(GammaCorrectionShader));
  }
}

export default Composer;
