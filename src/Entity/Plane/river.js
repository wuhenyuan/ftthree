/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-12-02 16:55:30
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { TextureLoader, Vector2 } from 'three';
import { Water } from 'three/examples/jsm/objects/Water2';
import refractionImg from '../../assets/texture/river/refraction.jpg';
import waterNormal1 from '../../assets/texture/river/Water_1_M_Normal.jpg';
import waterNormal2 from '../../assets/texture/river/Water_2_M_Normal.jpg';
import Entity from '../entity';
import { extend } from '../../Util/common';

/**
 * @description 河流
 * @param {object} opts - 动态河流参数设置
 * @param {string} opts.name - 要素名称
 * @param {string} opts.color - 河流颜色
 * @param {number} opts.flowXDirection - 河流X方向流向
 * @param {number} opts.flowYDirection - 河流Y方向流向
 * @param {number} opts.speed - 河流速度
 */
class River extends Entity {
  constructor(opts) {
    const defaultOpt = {
      name: 'river',
      color: '#1D282C',
      scale: 1,
      flowXDirection: 1,
      flowYDirection: 0,
      flowSpeed: 0.03
    };
    const curOpt = { ...defaultOpt, ...opts };
    super('river', curOpt);
    extend(this, curOpt);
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
    const textureLoader = new TextureLoader();
    console.log(this.geometry);
    const mesh = new Water(this.geometry, {
      color: this.color || '#1D282C',
      scale: this.scale || 1,
      flowDirection: new Vector2(this.flowXDirection, this.flowYDirection),
      textureWidth: 1024,
      textureHeight: 1024,
      flowSpeed: this.speed || 0.03,
      normalMap0: textureLoader.load(waterNormal1),
      normalMap1: textureLoader.load(waterNormal2),
      // flowMap: textureLoader.load(flowImg),
      refractionMap: textureLoader.load(refractionImg)
    });
    mesh.rotation.x = -Math.PI / 2;
    this.entities.push(mesh);
    this.group.add(mesh);
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }
}

export default River;
