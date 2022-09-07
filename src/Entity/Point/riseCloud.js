/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-09-07 10:31:30
 * @FilePath: \ftthree\src\Entity\Other\weather.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import * as THREE from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
// import cloud from '../../assets/texture/cloud1.png';
import lightSpot from '../../assets/texture/lightSpot.png';

/**
 * @description 上升粒子
 * @returns {RiseCloud} -返回上升粒子
 * @version 1.0.0
 */
class RiseCloud extends Entity {
  /**
   * @description 上升粒子
   * @param {object} options - 参数
   * @param {string} options.name - 图层名称
   * @param {number} options.count - 粒子数量
   * @param {Array} options.bounds - 粒子范围
   * @param {number} options.maxHeight - 粒子上升的最高高度
   * @param {number} options.height - 粒子最初高度
   * @param {number} options.scale - 粒子比例大小
   * @param {number} options.speed - 粒子上升速度
   * @param {string} options.url - 粒子图片路径
   * @param {string} options.color - 粒子颜色
   */
  constructor(options) {
    const baseOpt = {
      name: 'riseCloud',
      count: 400,
      bounds: [-200, -200, 200, 200],
      maxHeight: 100,
      height: 0,
      scale: 0.5,
      speed: 0.01,
      url: lightSpot,
      color: 'rgba(43, 76, 145, 1)'
    };

    const curOpt = { ...baseOpt, ...options };

    super('11234422', curOpt);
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
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    const lineGroup = new THREE.Group();
    const texture = new THREE.TextureLoader().load(this.url);
    const materialC = new THREE.SpriteMaterial({ map: texture, color: this.color, fog: false });
    for (let i = 0; i < this.count; i += 1) {
      const [x1, y1, x2, y2] = this.bounds;
      const positionx = this.randomNum(x1, x2, 6);
      const positiony = this.randomNum(y1, y2, 6);
      const sprite = new THREE.Sprite(materialC);
      const height = Math.random() * (this.maxHeight - this.height) + this.height;
      sprite.position.set(positionx, height, positiony);
      sprite.maxheight = this.maxHeight;
      sprite.scale.set(this.scale, this.scale, this.scale);
      lineGroup.add(sprite);
    }
    this.entities.push(lineGroup);
    this.group.add(lineGroup);
  }

  resetPosition(sprite) {
    const [x1, y1, x2, y2] = this.bounds;
    const positionx = this.randomNum(x1, x2, 6);
    const positiony = this.randomNum(y1, y2, 6);
    sprite.position.set(positionx, this.height, positiony);
  }

  randomNum(minNum, maxNum, decimalNum) {
    // 获取指定范围内的随机数, decimalNum指小数保留多少位
    let max = 0;
    let min = 0;
    if (minNum <= maxNum) {
      min = minNum;
      max = maxNum;
    } else {
      min = maxNum;
      max = minNum;
    }
    switch (arguments.length) {
      case 1:
        return Math.floor(Math.random() * (max + 1));
      case 2:
        return Math.floor(Math.random() * (max - min + 1) + min);
      case 3:
        return Number((Math.random() * (max - min) + min).toFixed(decimalNum));
      default:
        return Math.random();
    }
  }

  remove() {
    for (let i = 0; i < this.entities.length; i++) {
      this.disposeHierarchy(this.entities[i], this.dispose);
      this.group.remove(this.entities[i]);
    }
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    this.entities[0].traverse(item => {
      if (item instanceof THREE.Sprite) {
        const curitem = item;
        if (curitem.position.y > curitem.maxheight) {
          this.resetPosition(curitem);
        } else {
          curitem.translateY(27 * this.speed); // 速度
        }
      }
    });
  }
}

export default RiseCloud;
