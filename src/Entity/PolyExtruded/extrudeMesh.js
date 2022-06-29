/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-09-16 17:33:07
 * @LastEditors: cy
 * @LastEditTime: 2021-12-28 11:47:01
 */
/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-10 17:58:21
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-13 16:57:04
 */
import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

/**
 * @description  生成拉伸体
 * @returns {Entity} 根据vector3点数组生成拉伸体
 * @version 1.0.0
 */

class ExtrudeMesh extends Entity {
  /**
   *
   * @param {object} options -传入参数
   * @example
   * ExtrudeMesh({
   * ShapePoint, position, color, height , holepaths
   * })
   * @returns {Mesh} 返回的拉伸体mesh
   */

  constructor(options) {
    const curOpt = { ...options };
    super('extrudemesh', curOpt);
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
    const { ShapePoint, position, color = '#ff0000', height = 100, holepaths = [] } = this;
    const topShape = new THREE.Shape([...ShapePoint]);
    if (holepaths && holepaths.lenght > 0) {
      console.log('jinru');
      if (holepaths[0] instanceof Array) {
        holepaths.forEach(path => {
          const holepath = new THREE.Path(path);
          topShape.holes.push(holepath);
        });
      } else {
        const holepath = new THREE.Path(holepaths);
        topShape.holes.push(holepath);
      }
    }
    const extrudeSettings = {
      steps: 100,
      depth: height,
      bevelEnabled: true,
      bevelThickness: 1,
      bevelSize: 1,
      bevelOffset: 0,
      bevelSegments: 1
    };
    const geometry = new THREE.ExtrudeGeometry(topShape, extrudeSettings);
    // const topGeometry = new THREE.ShapeGeometry(topShape);
    const material = new THREE.MeshPhongMaterial({
      shininess: 80,
      color,
      // specular: 0x3f90ff,
      side: THREE.DoubleSide,
      transparent: false,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetUnits: 1.0,
      polygonOffsetFactor: 1
    });
    const topMesh = new THREE.Mesh(geometry, material);
    // topMesh.rotateX(-Math.PI / 2);
    // topMesh.rotateZ(Math.PI / 2);
    // topMesh.rotation.set(0, 0, Math.PI / 2);
    topMesh.position.set(position.x, position.y, position.z);
    this.entities.push(topMesh);
    this.viewer.scene.add(topMesh);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default ExtrudeMesh;
