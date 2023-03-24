/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-10-18 18:06:14
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-17 11:15:38
 */
import { Group, TextureLoader, SphereGeometry, MeshPhysicalMaterial, Mesh, Color } from 'three';

import Entity from '../entity';

import { extend } from '../../Util/common';

import earthImg from '../../assets/earth/earth.png';
import bumpImg from '../../assets/earth/Earth_NormalNRM.jpg';
import metalImg from '../../assets/earth/Earth_Glossiness.jpg';
import displacementImg from '../../assets/earth/Earth_Displacement.jpg';
import emssiveImg from '../../assets/earth/emissiveEarth.jpg';

class RealEarth extends Entity {
  constructor(options) {
    const baseOpt = {
      name: 'realEarth',
      radius: 5000
    };

    const curOpt = { ...baseOpt, ...options };
    super('realEarth', curOpt);
    extend(this, curOpt);
    this.group = new Group();
    this.group.name = curOpt.name;

    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.group.add(this.groundGroup);
      this.add(options);
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add(option) {
    this.id = this.createUuid();
    const texLoader = new TextureLoader();
    // immediately use the texture for material creation
    // const material = new THREE.MeshBasicMaterial({ map: texture });
    const geometry = new SphereGeometry(option.radius || 1000, 64, 32);
    const material = new MeshPhysicalMaterial({
      color: new Color(option.color || '#FFFFFF'),
      map: texLoader.load(earthImg),
      bumpMap: texLoader.load(bumpImg),
      bumpScale: 5,
      displacementMap: texLoader.load(displacementImg),
      displacementScale: option.displacementScale,
      metalnessMap: texLoader.load(metalImg),
      metalness: 0.0258,
      emissive: '#D08F37',
      emissiveMap: texLoader.load(emssiveImg),
      emissiveIntensity: 1,
      transparent: true,
      depthTest: false,
      opacity: 1,
      roughness: 0.9742
    });
    const sphere = new Mesh(geometry, material);
    // sphere.rotation.set(Math.PI / 2, 0, 0);
    this.group.add(sphere);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }
}

export default RealEarth;
