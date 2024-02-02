import { Group, TextureLoader, SphereGeometry, MeshPhysicalMaterial, Mesh, Color } from 'three';

import Entity from '../entity';

import { extend } from '../../Util/common';

import earthImg from '../../assets/earth/earth.png';
import bumpImg from '../../assets/earth/Earth_NormalNRM.jpg';
import metalImg from '../../assets/earth/Earth_Glossiness.jpg';
import displacementImg from '../../assets/earth/Earth_Displacement.jpg';
import emssiveImg from '../../assets/earth/Earth_Illumination.jpg';

class RealEarth extends Entity {
  /**
   * @description 真实地球
   * @param {object} options - 参数
   * @param {number} options.radius - 半径
   * @param {number} options.opacity - 透明度
   * @param {string} options.map - 地球贴图
   * @param {string} options.color - 基础贴图颜色叠加
   * @param {boolean} options.displacementMapSupport - 是否支持高度贴图
   * @param {boolean} options.bumpMapSupport - 是否支持凹凸贴图
   * @param {boolean} options.metalnessMapSupport - 是否支持金属贴图
   * @param {number} options.metalness - 金属度
   * @param {boolean} options.emissiveSupport - 是否支持发光通道
   * @param {boolean} options.emissiveMap - 发光纹理
   * @param {boolean} options.emissiveIntensity - 发光强度
   * @param {boolean} options.emissive - 发光颜色
   */
  constructor(options) {
    const baseOpt = {
      name: 'realEarth',
      radius: 5000,
      map: earthImg,
      color: '#D5DDE9',
      opacity: 0.561,
      bumpMapSupport: true,
      metalnessMapSupport: true,
      metalness: 0.071,
      displacementMapSupport: true,
      emissiveSupport: true,
      emissiveMap: emssiveImg,
      emissiveIntensity: 1.5,
      emissive: '#2D63C0'
    };

    const curOpt = { ...baseOpt, ...options };
    super('realEarth', curOpt);
    extend(this, curOpt);
    this.group = new Group();
    this.group.name = curOpt.name;

    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    const texLoader = new TextureLoader();
    // immediately use the texture for material creation
    // const material = new THREE.MeshBasicMaterial({ map: texture });
    const geometry = new SphereGeometry(this.radius || 1000, 64, 32);
    // immediately use the texture for material creation
    // const material = new THREE.MeshBasicMaterial({ map: texture });
    const maptexture =
      this.map && this.map !== '' ? texLoader.load(this.map) : texLoader.load(earthImg);
    const emissiveMaptexture =
      this.emissiveMap && this.emissiveMap !== '' ? texLoader.load(this.emissiveMap) : null;
    const material = new MeshPhysicalMaterial({
      color: new Color(this.color),
      map: maptexture,
      bumpMap: this.isBumpMap ? texLoader.load(bumpImg) : null,
      bumpScale: 5,
      displacementMap: this.isDisplacement ? texLoader.load(displacementImg) : null,
      // displacementScale: option.displacementScale,
      metalnessMap: this.isMetalnessMap ? texLoader.load(metalImg) : null,
      metalness: this.metalness,
      emissive: new Color(this.emissive),
      emissiveMap: emissiveMaptexture,
      emissiveIntensity: this.emissiveIntensity,
      transparent: true,
      depthTest: false,
      opacity: 1,
      roughness: 1 - this.metalness
    });
    const sphere = new Mesh(geometry, material);
    sphere.name = this.name;
    // sphere.rotation.set(Math.PI / 2, 0, 0);
    this.group.add(sphere);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }
}

export default RealEarth;
