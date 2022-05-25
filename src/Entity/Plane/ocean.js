/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-25 16:55:44
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { Water } from 'three/examples/jsm/objects/Water';
import * as THREE from 'three';
import baseMap from '../../assets/texture/waternormals.jpg';
import Entity from '../entity';
import { extend } from '../../Util/common';

/**
 * @description 海洋材质
 * @param {object} opts -动态水面参数设置
 * @param {number} opts.texture -反射分辨率
 * @param {number} opts.alpha -透明度
 * @param {*} opts.sunColor -太阳光颜色
 * @param {*} opts.waterColor -水面颜色
 * @param {number} opts.distortionScale -波浪深度
 * @param {number} opts.size -波浪密度
 * @param {number} opts.highly -水面高度
 * @param {number} opts.flowing -水流方向及速度
 * @param {THREE.BufferGeometry} opts.geometry -几何对象
 */
class Ocean extends Entity {
  constructor(opts) {
    super('ocean', opts);
    const curOpt = { ...opts };
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    const {
      texture, // 反射分辨率
      // alpha, // 透明度
      sunColor, // 太阳光颜色
      waterColor, // 水面颜色
      distortionScale, // 波浪深度
      // size, // 波浪密度
      // encoding, // 是否开启RGB模式（如开启gamma，则需true。否则false。开启后期通道需设置为false）
      // highly // 水面高度
      geometry
    } = this;

    const t = new THREE.TextureLoader().load(baseMap);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    const mesh = new Water(geometry, {
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      waterNormals: t,
      sunDirection: new THREE.Vector3(),
      sunColor: sunColor || 0xfffbf5,
      waterColor: waterColor || 0x2294ff,
      distortionScale: distortionScale || 2
    });
    mesh.rotation.x = -Math.PI / 2;
    this.entities.push(mesh);
    this.viewer.scene.add(mesh);
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  update() {
    this.entities[0].material.uniforms.time.value += this.flowing / 60;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default Ocean;
