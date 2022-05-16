/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-16 15:41:01
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass';
import * as THREE from 'three';

/**
 * @description  轮廓高亮效果设置
 * @param {ftthree.Viewer}viewer - 场景类
 */
class OutLine {
  constructor(viewer) {
    const { scene, camera, canvas } = viewer;
    const resolution = new THREE.Vector2(canvas.clientWidth, canvas.clientHeight);
    const outlinePass = new OutlinePass(resolution, scene, camera);
    /**
     * @description 轮廓边强度
     * @type {number}
     */
    this.edgeStrength = 5.0;
    outlinePass.edgeStrength = this.edgeStrength;
    /**
     * @description 光晕
     * @type {number}
     */
    this.edgeGlow = 0.8;
    outlinePass.edgeGlow = this.edgeGlow;

    /**
     * @description 粗细
     * @type {number}
     */
    this.edgeThickness = 1.0;
    outlinePass.edgeThickness = this.edgeThickness;

    /**
     * @description 闪烁
     * @type {number}
     */
    this.pulsePeriod = 0;
    outlinePass.pulsePeriod = this.pulsePeriod;

    /**
     * @description 轮廓颜色
     * @type {*}   叠加的颜色16进制色值
     */
    this.visibleEdgeColor = 0xff9600;
    outlinePass.visibleEdgeColor.set(0xff9600);

    /**
     * @description 被挡住的颜色
     * @type {*} 叠加的颜色16进制色值
     */
    this.hiddenEdgeColor = 0x2b0d00;
    outlinePass.hiddenEdgeColor.set(0x2b0d00);

    return outlinePass;
  }
}

export default OutLine;
