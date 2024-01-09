/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: cy
 * @LastEditTime: 2023-03-07 11:33:41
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
   * @param {Array} options.position - 粒子组坐标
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
      position: [0, 0, 0],
      count: 400,
      bounds: [-200, -200, 200, 200],
      maxHeight: 100,
      height: 0,
      scale: 0.5,
      speed: 10,
      url: lightSpot,
      renderOrder: 1,
      color: 'rgba(43, 76, 145, 1)'
    };

    const curOpt = { ...baseOpt, ...options };

    super('11234422', curOpt);
    extend(this, curOpt);
    if (
      options.color &&
      typeof this.color !== 'string' &&
      JSON.stringify(this.color).includes('{')
    ) {
      const keys = Object.keys(this.color);
      this.colorobjs = {};
      keys.forEach(key => {
        this.colorobjs[`${key}`] = new THREE.Color(this.color[key]);
      });
      if (!this.colorobjs['0']) {
        this.colorobjs['0'] = new THREE.Color('rgba(0, 0, 255, 1)');
        this.color['0'] = 'rgba(0, 0, 255, 1)';
      }
      if (!this.colorobjs['1']) {
        this.colorobjs['1'] = new THREE.Color('rgba(255, 0, 0, 1)');
        this.color['1'] = 'rgba(255, 0, 0, 1)';
      }
      console.log(this.colorobjs);
    }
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
    lineGroup.renderOrder = this.renderOrder;
    lineGroup.position.set(...this.position);
    const texture = new THREE.TextureLoader().load(this.url);

    const materialC = new THREE.SpriteMaterial({
      map: texture,
      color: this.setColorByTime(0),
      fog: false
    });
    for (let i = 0; i < this.count; i += 1) {
      const [x1, y1, x2, y2] = this.bounds;
      const positionx = this.randomNum(x1, x2, 6);
      const positiony = this.randomNum(y1, y2, 6);
      const sprite = new THREE.Sprite(materialC.clone());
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

  setColorByTime(value) {
    const backupcolor = this.color.isColor ? this.color : new THREE.Color(this.color);
    if (typeof this.color === 'string' || !JSON.stringify(this.color).includes('{')) {
      return backupcolor;
    }
    let resultColor = null;
    const numkeys = Object.keys(this.color);
    numkeys.sort((a, b) => {
      return parseFloat(a) - parseFloat(b);
    });
    // eslint-disable-next-line consistent-return
    numkeys.forEach((k, i) => {
      const curnum = parseFloat(k);
      const nextnum = parseFloat(numkeys[i + 1]);
      if (value > curnum && value < nextnum) {
        const curpesent = (value - curnum) / (nextnum - curnum);
        const curcolor = this.colorobjs[`${k}`];
        const nextcolor = this.colorobjs[`${numkeys[i + 1]}`];

        resultColor = new THREE.Color(
          curcolor.r + (nextcolor.r - curcolor.r) * curpesent,
          curcolor.g + (nextcolor.g - curcolor.g) * curpesent,
          curcolor.b + (nextcolor.b - curcolor.b) * curpesent
        );
      }
    });
    if (resultColor) {
      return resultColor;
    }
    return backupcolor;
  }

  remove() {
    for (let i = 0; i < this.entities.length; i++) {
      this.disposeHierarchy(this.entities[i], this.dispose);
      this.group.remove(this.entities[i]);
    }
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {
    // console.log(
    //   this.setColorByTime(
    //     (this.entities[0].children[0].position.y - this.height) /
    //       (this.entities[0].children[0].maxheight - this.height)
    //   )
    // );
    this.entities[0].traverse(item => {
      if (item instanceof THREE.Sprite) {
        const curitem = item;
        if (curitem.position.y > curitem.maxheight) {
          this.resetPosition(curitem);
          curitem.material.color = this.setColorByTime(0);
        } else {
          curitem.translateY(27 * (this.speed / 1000)); // 速度
          curitem.material.color = this.setColorByTime(
            (curitem.position.y - this.height) / (curitem.maxheight - this.height)
          );
        }
      }
    });
  }
}

export default RiseCloud;
