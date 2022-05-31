/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 15:32:36
 * @LastEditors: xjh
 * @LastEditTime: 2022-05-27 15:33:47
 */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector';
import Marker from '../Entity/Point/marker';

export default class EffectsManage {
  constructor(viewer, opts) {
    this.options = { ...opts };
    this.layer = new THREE.Group();
    this.viewer = viewer;
    this.viewer.scene.add(this.layer);
    this.initEffects(this.options.data);
  }

  initEffects(data) {
    data.map(item => {
      switch (item.type) {
        case 'reflector':
          this.addReflector(item.options);
          break;
        case 'sprites':
          this.addSprites(item.options);
          break;
        case 'css3d':
          break;
        default:
          break;
      }
      return item;
    });
  }

  addSprites(effectOpts) {
    const { img: image, position, name, scale } = effectOpts;
    const marker = new Marker({
      name,
      image,
      scale: new THREE.Vector3(...scale),
      position: new THREE.Vector3(...position),
      click: entity => {
        console.log(entity);
      }
    });
    this.viewer.addEntity(marker);
  }

  addReflector(effectOpts) {
    const { radius, position, name } = effectOpts;
    const mirrorGeometry = new THREE.CircleGeometry(radius, 64);
    const mirror = new Reflector(mirrorGeometry, {
      textureHeight: 1024,
      textureWidth: 1024,
      opacity: 0.1
    });
    mirror.name = name;
    mirror.material.transparent = true;
    mirror.material.polygonOffset = true;
    mirror.material.polygonOffsetFactor = -3;
    mirror.position.set(...position);
    mirror.rotateX(-Math.PI / 2);
    this.layer.add(mirror);
  }

  reloadEffects(data) {
    this.clearLayer();
    this.initEffects(data);
  }

  clearLayer() {
    this.layer.clear();
    this.viewer.entities.map(entity => {
      this.viewer.removeEntity(entity);
      return null;
    });
  }
}
