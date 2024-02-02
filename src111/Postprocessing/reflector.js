/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-07 11:37:38
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-03 17:23:34
 * @FilePath: \ftthree\src\Viewer\reflector.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Shape, ShapeGeometry, MeshBasicMaterial, Mesh } from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector';
import MeshReflectorMaterial from '../Entity/Plane/MeshReflectorMaterial';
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
 * @description 光滑地面，例如地砖的镜面反射(shape)
 * @param {object} options - 参数
 * @param {number} options.width - 宽
 * @param {number} options.height - 高
 * @param {number} options.radius - 半径
 * @param {Array} options.position - 位置
 * @param {number} options.opacity - 透明度
 * @param {number} options.scene - 场景
 * @param {number} options.quality - 反射纹理质量
 */
function GroundMirror({ width, height, radius, position, opacity, scene, quality }) {
  const roundedRect = (x1, y1, width1, height1, radius1) => {
    const shape = new Shape();
    shape.moveTo(x1, y1 + radius1);
    shape.lineTo(x1, y1 + height1 - radius1);
    shape.quadraticCurveTo(x1, y1 + height1, x1 + radius1, y1 + height1);
    shape.lineTo(x1 + width1 - radius1, y1 + height1);
    shape.quadraticCurveTo(x1 + width1, y1 + height1, x1 + width1, y1 + height1 - radius1);
    shape.lineTo(x1 + width1, y1 + radius1);
    shape.quadraticCurveTo(x1 + width1, y1, x1 + width1 - radius1, y1);
    shape.lineTo(x1 + radius1, y1);
    shape.quadraticCurveTo(x1, y1, x1, y1 + radius1);
    return shape;
  };
  const bound = roundedRect(-width / 2, -height / 2, width, height, radius);
  const groundGeometry = new ShapeGeometry(bound);
  const mirror = new Reflector(groundGeometry, {
    clipBias: 0.003,
    textureHeight: quality || window.innerWidth * window.devicePixelRatio,
    textureWidth: quality || window.innerHeight * window.devicePixelRatio,
    color: 0x777777,
    opacity: opacity || 0.8
  });
  mirror.material.transparent = true;
  mirror.position.set(...position);
  mirror.rotateX(-Math.PI / 2);
  mirror.name = 'groundMirror';
  scene.add(mirror);
}

/**
 * @description 模拟地面反射
 * @param opts
 * @param opts.width
 * @param opts.height
 * @param opts.radius
 * @param opts.position
 * @param opts.opacity
 * @param opts.quality
 * @param opts.meshs
 * @param opts.viewer
 */
function MeshReflector({ width, height, radius, position, viewer }) {
  const roundedRect = (x1, y1, width1, height1, radius1) => {
    const shape = new Shape();
    shape.moveTo(x1, y1 + radius1);
    shape.lineTo(x1, y1 + height1 - radius1);
    shape.quadraticCurveTo(x1, y1 + height1, x1 + radius1, y1 + height1);
    shape.lineTo(x1 + width1 - radius1, y1 + height1);
    shape.quadraticCurveTo(x1 + width1, y1 + height1, x1 + width1, y1 + height1 - radius1);
    shape.lineTo(x1 + width1, y1 + radius1);
    shape.quadraticCurveTo(x1 + width1, y1, x1 + width1 - radius1, y1);
    shape.lineTo(x1 + radius1, y1);
    shape.quadraticCurveTo(x1, y1, x1, y1 + radius1);
    return shape;
  };
  const bound = roundedRect(-width / 2, -height / 2, width, height, radius);

  const fadingReflectorOptions = {
    mixBlur: 1,
    mixStrength: 1,
    resolution: 2048, // 材质图的解析度
    blur: [0, 0], // 高斯模糊的材质解析度
    minDepthThreshold: 0.7, // 从多远的位置开始淡出  0-1
    maxDepthThreshold: 1, // 到多远的地方会淡出没画面  其数值不限于0~1
    depthScale: 2,
    depthToBlurRatioBias: 0.25,
    mirror: 0,
    distortion: 2,
    mixContrast: 2,
    reflectorOffset: 0, // 镜面与物理中间是否留一段距离才开始反射
    bufferSamples: 8,
    metalness: 0.5,
    roughness: 1
  };
  const groundGeometry = new ShapeGeometry(bound);
  const material = new MeshBasicMaterial();
  const mirror = new Mesh(groundGeometry, material);
  // 将材质置换为MeshReflectorMaterial
  mirror.material = new MeshReflectorMaterial(
    viewer.renderer,
    viewer.camera,
    viewer.scene,
    mirror,
    fadingReflectorOptions
  );
  mirror.material.transparent = true;
  mirror.position.set(...position);
  mirror.rotateX(-Math.PI / 2);
  mirror.name = 'groundMirror';
  viewer.scene.add(mirror);
  const update = () => {
    mirror.material.update();
  };

  viewer.animationManager.regist(''.concat('updateMirror', 'Update_').concat('123123'), update);
}

export { setSsrThickness, setSsrDistance, addReflectorObject, GroundMirror, MeshReflector };
