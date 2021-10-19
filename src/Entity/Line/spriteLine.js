/*
 * @Author: your name
 * @Date: 2020-11-16 16:20:02
 * @LastEditTime: 2021-09-15 17:58:35
 * @LastEditors: cy
 * @Description: In User Settings Edit
 * @FilePath: \3d_bigdata_visualization\src\mapeffects\flowTrailPlaneLine.js
 */

import * as THREE from 'three';

import { MeshLine, MeshLineMaterial } from 'ft.three.meshline';
import Entity from '../entity';
import { extend } from '../../Util/common';

// 贴图飞线
class SpriteLine extends Entity {
  /**
   **
   *
   * @description 精灵图飞线
   * @param {*} options - 参数
   */
  constructor(options) {
    const curOpt = { ...options };
    super('SpriteLine', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    const { canvas } = this;
    if (!canvas) {
      // throw 'canvas not found';
    }
    const spriteLine = this.createSpriteLine();
    this.entities.push(spriteLine);
    this.viewer.scene.add(spriteLine);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    // this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  createSpriteLine() {
    const { lineWidth, textureUrl, path } = this;
    // this.viewer.animationManager.regist(
    //   ''.concat(this.name, 'Update_').concat(this.id),
    //   this.update.bind(this)
    // );
    const geometry = this.createLineGeometry(path);
    const meshLine = new MeshLine();
    meshLine.setGeometry(geometry);
    const material = this.getLineMaterial(lineWidth, textureUrl);
    material.uniforms.resolution.value.set(this.canvas.clientWidth, this.canvas.clientHeight);
    const spriteLine = new THREE.Mesh(meshLine.geometry, material);
    spriteLine.clock = new THREE.Clock();
    return spriteLine;
  }

  /**
   **
   *
   * @description 获取线的材质
   * @param {*} lineWidth - 线宽
   * @param {*} textureUrl - 纹理图路径
   * @returns {material} 材质
   */
  getLineMaterial(lineWidth, textureUrl) {
    const texture = new THREE.TextureLoader().load(textureUrl);
    texture.anisotropy = 16;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return new MeshLineMaterial({
      map: texture,
      useMap: true,
      lineWidth,
      sizeAttenuation: false,
      transparent: true,
      depthTest: true
    });
  }

  /**
   **
   *
   * @param {*} path - 飞线路径
   * @returns {geometry}线几何
   */
  createLineGeometry(path) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(path), 3));
    return geometry;
  }

  //   update() {
  //     const curItem = this.entities[0];
  //     for (let i = 0; i < curItem.length; i++) {
  //       curItem[i].material.uniforms.offset.value.x -= 0.3 * curItem.children[i].clock.getDelta();
  //     }
  //   }
}

export default SpriteLine;
