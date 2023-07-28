/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-10 17:58:21
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-07-28 17:41:15
 */
import {
  BoxGeometry,
  Mesh,
  MeshPhongMaterial,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class Histogram extends Entity {
  /**
   * @description  建立3D立体的柱状图，适用于大批量设备的性能展示，内置2种样式，分别表现：容量用量、安全指标等类型
   * @param {object} options -  - 参数设置
   * @param {string} options.name -柱状图名字
   * @param {string} options.type -  0：容量占比  1：承重安全
   * @param {Array} options.levels -  蓝、绿、红的色阶范围
   * @param {Array} options.config - 数组对象，参数设置
   * @param {number} options.config.id - 字符串，该柱体的id号。
   * @param {Array} options.config.position - 数组，该柱体的xyz坐标位置。
   * @param {number}   options.config.radiu - 数字，该柱体的长宽边长（或者半径）。
   * @param {number}    options.config.height - 数字，该柱体的默认总高度。
   * @param {number}    options.config.minValue - 数字，范围最小值。
   * @param {number}    options.config.maxValue - 数字，范围最大值。
   * @param {number}    options.config.value - 范围值
   */
  constructor(options) {
    const baseOpt = {
      name: 'histogram',
      type: 0, // 0：容量占比  1：承重安全
      levels: [30, 60], // 蓝、绿、红的色阶范围
      config: [
        {
          id: 1, // 该柱体的id号
          position: [0, 0, 0], // 该柱体的xyz坐标位置
          radius: 26, // 该柱体的长宽边长（或者半径）
          height: 80, // 该柱体的默认总高度
          minValue: 0, // 最小值
          maxValue: 100, // 最大值
          value: 30
        },
        {
          id: 2, // 该柱体的id号
          position: [10, 0, 0], // 该柱体的xyz坐标位置
          radius: 26, // 该柱体的长宽边长（或者半径）
          height: 80, // 该柱体的默认总高度
          minValue: 0, // 最小值
          maxValue: 100, // 最大值
          value: 50
        }
      ]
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

    if (this.type === 0) {
      this.createCapacity();
    } else {
      this.createBearing();
    }
  }

  createCapacity() {
    for (let i = 0; i < this.config.length; i++) {
      const opt = this.config[i];
      const bHeight = opt.height / opt.maxValue;
      const color1 = this.randomColor(this.levels[0], this.levels[1]);
      const bgeometry = new BoxGeometry(opt.radius, opt.height, opt.radius);
      const geometry = new BoxGeometry(opt.radius, bHeight * opt.value, opt.radius);
      const edges = new EdgesGeometry(bgeometry);
      const lineMaterial = new LineBasicMaterial({ color: color1 });
      const lineS = new LineSegments(edges, lineMaterial);
      lineS.position.set(opt.position[0], opt.height / 2, opt.position[2]);
      this.group.add(lineS);
      const material = new MeshPhongMaterial({ color: color1 });
      const mesh = new Mesh(geometry, material);
      mesh.name = this.name;
      this.entities.push(mesh);
      mesh.position.set(opt.position[0], (bHeight * opt.value) / 2, opt.position[2]);
      this.group.add(mesh);
    }
  }

  createBearing() {
    for (let i = 0; i < this.config.length; i++) {
      const opt = this.config[i];
      const color1 = this.randomColor(this.levels[0], this.levels[1]);
      const bHeight = opt.height / opt.maxValue;
      const geometry = new BoxGeometry(opt.radius, bHeight * opt.value, opt.radius);
      const material = new MeshPhongMaterial({ color: color1 });
      const mesh = new Mesh(geometry, material);
      mesh.name = this.name;
      this.entities.push(mesh);
      mesh.position.set(opt.position[0], opt.height / 2, opt.position[2]);
      this.group.add(mesh);
    }
  }

  /**
   * @param min
   * @param max
   */
  rn(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
  }

  /**
   * @param min
   * @param max
   */
  randomColor(min, max) {
    const r = this.rn(min, max);
    const g = this.rn(min, max);
    const b = this.rn(min, max);
    return `rgb(${r},${g},${b})`;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    // this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  update() {}
}

export default Histogram;
