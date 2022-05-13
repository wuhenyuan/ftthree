/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-13 11:49:47
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { SSRPass } from 'three/examples/jsm/postprocessing/SSRPass';
import { ReflectorForSSRPass } from 'three/examples/jsm/objects/ReflectorForSSRPass';
import * as THREE from 'three';

/**
 * @description  指定物体对周边环境的镜面反射
 * @param {object}viewer - 场景类
 */
class Reflector {
  constructor(viewer) {
    const { scene, camera, renderer, canvas } = viewer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.canvas = canvas;
  }

  /**
   * @description 开启反射
   * @param {Array} selects - 网格数组，指定反射的网格
   * @param {number} opacity -  反射通透率0-1
   * @param {number} maxDistance -  反射周边物体的距离
   * @param {number} width - 反射平面宽度
   * @param {boolean} enabled -  反射功能是否开启
   * @returns reflector
   */
  initReflector(selects, opacity, maxDistance, width, enabled) {
    const geometry = new THREE.PlaneGeometry(width, width);
    const groundReflector = new ReflectorForSSRPass(geometry, {
      clipBias: 0.0003,
      textureWidth: this.canvas.clientWidth,
      textureHeight: this.canvas.clientHeight,
      color: 0x888888,
      useDepthTexture: true
    });
    groundReflector.material.depthWrite = false;
    groundReflector.visible = false;
    groundReflector.rotation.x = -Math.PI / 2;
    // groundReflector.maxDistance = maxDistance;
    // groundReflector.opacity = opacity;
    groundReflector.name = 'groundReflector';
    this.scene.add(groundReflector);
    const reflector = new SSRPass({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      width: this.canvas.clientWidth,
      height: this.canvas.clientHeight,
      selects,
      // opacity,
      // maxDistance,
      enabled,
      groundReflector
    });
    return reflector;
  }
}

export default Reflector;
