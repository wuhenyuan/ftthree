/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-10 15:20:35
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-08 17:20:14
 */
// import { MeshFaceMaterial } from 'three';

/**
 * 事件监听
 *
 * @param Base -基类
 * @class
 * @name DestroyAble
 */
const DestroyAble = Base =>
  class extends Base {
    /**
     * *
     *
     * @description 添加监听
     * @param {object} entities -实体集合
     * @param callbackFn -回调事件
     */
    disposeHierarchy(entities, callbackFn) {
      const childCount = entities.children.length;
      if (childCount > 0) {
        for (let l = entities.children.length - 1; l >= 0; l--) {
          const entity = entities.children[l];
          this.disposeHierarchy(entity, callbackFn);
          callbackFn(entity, this);
        }
      } else {
        callbackFn(entities, this);
      }
    }

    /**
     * *
     *
     * @description 添加监听
     * @param {object} entity -实体集合
     * @param {object} self -指向
     */
    dispose(entity, self) {
      const { geometry, material } = entity;
      if (geometry) geometry.dispose();
      if (material) {
        // if (material instanceof MeshFaceMaterial || material.type === 'MeshFaceMaterial') {
        //   material.materials.forEach(curMaterial => {
        //     self.disposeMaterial(curMaterial);
        //   });
        // } else {
        self.disposeMaterial(material);
        // }
      }
    }

    /**
     * *
     *
     * @description 添加监听
     * @param {object} material -材质
     */
    disposeMaterial(material) {
      const { map, lightMap, bumpMap, normalMap, specularMap, envMap } = material;
      if (map) map.dispose();
      if (lightMap) lightMap.dispose();
      if (bumpMap) bumpMap.dispose();
      if (normalMap) normalMap.dispose();
      if (specularMap) specularMap.dispose();
      if (envMap) envMap.dispose();
      material.dispose();
    }
  };

export default DestroyAble;
