/*
 * @Description:
 * @Autor: xjh
 * @D
 te: 2021-06-10 11:50:24
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-04-19 15:52:08
 */
import { Layers, ShaderMaterial, MeshBasicMaterial } from 'three';
import { Layers as LayersEnum } from '../../enum';
import ObjectUtils from '../../utils/ObjectUtils';

// todo
let hideLayer;
/** 是否遮挡辉光 */
let hideObjMap;
const darkMaterial = new MeshBasicMaterial({ color: 'black' });
// const darkMaterial = new ShaderMaterial({
//   vertexShader: /* glsl */ `
//     attribute mat4 instanceMatrix;
//     void main() {
//       // 位置变换
//       vec4 worldPosition = instanceMatrix * vec4(position, 1.0);
//       gl_Position = projectionMatrix * modelViewMatrix * worldPosition;

//     }
//   `,
//   fragmentShader: `
//   void main() {
//   gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); // RGBA: 黑+不透明
// }`
// });
/**
 * @description 存储当前网格对象材质
 * @param bloomLayer
 * @param materials
 */
function darkenNonBloomed(bloomLayer, materials, beforeRenders) {
  const tMaterials = materials;
  const tBeforeRenders = beforeRenders;
  return obj => {
    const tObj = obj;
    if (
      (obj.isMesh || obj.isSprite || obj.isLine || obj.isPoints) &&
      bloomLayer.test(obj.layers) === false
    ) {
      tMaterials[obj.uuid] = obj.material;
      const isTransformControls = ObjectUtils.utilsFindParent(obj, o => o.isTransformControls);
      const isHelper = obj.type?.toLowerCase().includes('helper');
      if (tObj.material instanceof Array) {
        for (let i = 0; i < tObj.material.length; i++) {
          // const material = tObj.material[i];
          if (isTransformControls || isHelper) {
            tObj.material[i].colorWrite = false;
          } else {
            tObj.material[i] = darkMaterial; // 2024.1.23 解决设置辉光后导致穿透问题
          }
        }
      } else if (isTransformControls || isHelper) {
        tObj.material.colorWrite = false;
      } else {
        tObj.material = darkMaterial; // 2024.1.23 解决设置辉光后导致穿透问题
        tBeforeRenders[obj.uuid] = obj.onBeforeRender;
        const oldBeforeRender = obj.onBeforeRender.bind(obj);
        tObj.onBeforeRender = (...args) => {
          // 解决部分模型穿透，透明贴图的面遮挡辉光等问题
          if (oldBeforeRender) {
            oldBeforeRender(...args);
          }
          const oldMaterial = tMaterials[tObj.uuid];
          if (tObj.material.side !== oldMaterial.side) {
            tObj.material.side = oldMaterial.side;
            // tObj.material.needsUpdate = true;
          }

          if (oldMaterial.transparent !== tObj.material.transparent) {
            // tObj.material.transparent = oldMaterial.transparent;
            tObj.material.depthWrite = !oldMaterial.transparent;
          }

          // 解决到处场景开启辉光会闪烁问题
          // tObj.material.map = oldMaterial.map;
          // tObj.material.transparent = oldMaterial.transparent;
        };
      }
    }
    if (obj.visible && hideLayer.test(obj.layers) && bloomLayer.test(obj.layers) === false) {
      hideObjMap.set(obj, obj.visible);
      obj.visible = false;
    }
  };
}

/**
 * @description 恢复场景网格对象材质，材质颜色写入设置为true
 * @param materials
 */
function restoreMaterial(materials, beforeRenders) {
  const tMaterials = materials;
  const tBeforeRenders = beforeRenders;
  return obj => {
    const tObj = obj;
    if (materials[obj.uuid]) {
      // 2024.1.23 解决设置辉光后导致穿透问题
      tObj.material = materials[obj.uuid];
      tObj.material.colorWrite = true;
      tObj.onBeforeRender = tBeforeRenders[obj.uuid] ?? (() => {});
      delete tBeforeRenders[obj.uuid];
      // tObj.material.needsUpdate = true;
      delete tMaterials[obj.uuid];
    }
  };
}

/**
 * @description 恢复场景网格对象可见性
 * @param materials
 */
function restoreDisableBloomOcclusionObjectVisibilty() {
  // eslint-disable-next-line no-restricted-syntax
  for (const [obj, value] of hideObjMap) {
    obj.visible = value;
  }
  hideObjMap.clear();
}

/**
 * @description 创建图层，用于区分发光物体
 * @param num
 */
function createLayer(num) {
  const layer = new Layers();
  layer.set(num);
  return layer;
}

hideObjMap = new Map();
hideLayer = createLayer(LayersEnum.disableBloomOcclusion);

export {
  darkenNonBloomed,
  restoreMaterial,
  createLayer,
  restoreDisableBloomOcclusionObjectVisibilty
};
