/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-07-07 17:24:00
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector';
/**
 * @description 加入场景反射对象
 * @param {Composer}composer - 后处理效果类
 * @param {Array} selects - 网格数组，指定反射的网格
 */
function addReflectorObject(composer, selects) {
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
function setSsrDistance(composer, distance) {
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
function setSsrThickness(composer, ssrThickness) {
  const effect = composer;
  effect.composerEnabled = true;
  effect.enableSsrPass(true);
  effect.ssrPass.thickness = ssrThickness;
}

/**
 * @description 光滑地面，例如地砖的镜面反射
 * @param {string} name - 名称
 * @param {Array} boundary - 长宽
 * @param {Array} position - 位置
 */
function GroundMirror(name, boundary, position) {
  const groundGeometry = new THREE.PlaneBufferGeometry(...boundary);
  const mirror = new Reflector(groundGeometry, {
    textureHeight: 1024,
    textureWidth: 1024,
    opacity: 1
  });
  mirror.material.transparent = true;
  // mirror.material.polygonOffset = true;
  // mirror.material.polygonOffsetFactor = -3;
  mirror.position.set(...position);
  mirror.rotateX(-Math.PI / 2);
  mirror.name = name;
  return mirror;
}

export { setSsrThickness, setSsrDistance, addReflectorObject, GroundMirror };
