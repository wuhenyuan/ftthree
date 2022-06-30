/*
 * @Author: your name
 * @Date: 2020-11-16 16:20:02
<<<<<<< Updated upstream
 * @LastEditTime: 2022-06-29 16:44:26
 * @LastEditors: wenrongz 2920356983@qq.com
=======
 * @LastEditTime: 2022-06-29 19:47:30
 * @LastEditors: xjh
>>>>>>> Stashed changes
 * @Description: In User Settings Edit
 * @FilePath: \3d_bigdata_visualization\src\mapeffects\flowTrailPlaneLine.js
 */

import * as THREE from 'three';

import { MeshLine, MeshLineMaterial } from 'three.meshline';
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
    const baseOpt = {
      name: 'spriteLine',
      speed: 0.1
    };
    const curOpt = { ...baseOpt, ...options };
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
    this.name += this.createUuid();
    const { canvas } = this;
    if (!canvas) {
      // throw 'canvas not found';
    }
    const spriteLine = this.createSpriteLine();
    spriteLine.renderOrder = this.renderOrder;
    spriteLine.position.set(...this.position);
    this.entities.push(spriteLine);
    this.viewer.scene.add(spriteLine);
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  createSpriteLine() {
    const { canvas, lineWidth, map, path } = this;
    const geometry = this.createLineGeometry(path);
    const meshLine = new MeshLine();
    meshLine.setGeometry(geometry);
    const material = this.getLineMaterial(lineWidth, map);
    material.uniforms.resolution.value.set(canvas.clientWidth, canvas.clientHeight);
    const spriteLine = new THREE.Mesh(meshLine.geometry, material);
    spriteLine.clock = new THREE.Clock();
    return spriteLine;
  }

  /**
   **
   *
   * @description 获取线的材质
   * @param {*} lineWidth - 线宽
   * @param {*} map - 纹理图路径
   * @returns {material} 材质
   */
  getLineMaterial(lineWidth, map) {
    const texture = new THREE.TextureLoader().load(map);
    texture.anisotropy = 16;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return new MeshLineMaterial({
      map: texture,
      useMap: true,
      lineWidth,
      sizeAttenuation: false,
      transparent: true,
      depthTest: true,
      polygonOffset: this.polygonOffset || 0,
      polygonOffsetUnits: this.polygonOffsetUnits || 0,
      polygonOffsetFactor: this.polygonOffsetFactor || 0
      // color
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

  update() {
    this.entities[0].material.uniforms.offset.value.x -=
      this.speed * this.entities[0].clock.getDelta();
  }
}

export default SpriteLine;
