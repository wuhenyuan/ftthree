/*
 * @Author: oyzy
 * @Date: 2021-09-01 16:01:27
 * @LastEditTime: 2022-08-23 19:43:11
 * @LastEditors: wenrongz 2920356983@qq.com
 * @Description:
 * @FilePath: \ftthree\src\Entity\Point\marker.js
 */
import { TextureLoader, SpriteMaterial, Sprite, sRGBEncoding } from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';
import markerPng from '../../assets/texture/marker.png';

/**
 * @description 精灵图标类
 * @returns {Marker} -返回图标对象
 * @version 1.0.0
 */
class Marker extends Entity {
  /**
   * @description 精灵图标类
   * @param {object} options -  -参数
   * @param {string} options.name - 图层类
   * @param {boolean} options.show - 是否显示
   * @param {number} options.renderOrder - 渲染层级
   * @param {Array} options.position - 图标位置坐标
   * @param {Array} options.scale - 图标比例
   * @param {string} options.path - 图标路径
   * @param {Function} options.click - 图标点击后的回调参数
   */
  constructor(options) {
    const defaultOpt = {
      name: 'marker',
      show: true,
      renderOrder: 22,
      position: [0, 1, 0],
      scale: [2, 2, 2],
      path: markerPng,
      click: entity => {
        console.log(entity);
      }
    };
    const curOpt = { ...defaultOpt, ...options };
    super('marker', options);
    extend(this, curOpt);
    Object.assign(this, options);
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    // this.name = this.sname + this.createUuid();
    this.id = this.createUuid();
    this.entities.push(this.createMarker());
    this.group.add(this.entities[0]);
    this.viewer.cameraControl.controls.addEventListener(
      'update',
      this.controlUpdateListener.bind(this)
    );
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.cameraControl.controls.removeEventListener(
      'update',
      this.controlUpdateListener.bind(this)
    );
  }

  createMarker() {
    const map = new TextureLoader().load(this.path);
    map.encoding = sRGBEncoding;
    const material = new SpriteMaterial({ map, opacity: 1 });
    const sprite = new Sprite(material);
    sprite.name = this.name;
    sprite.scale.set(...this.scale);
    sprite.position.set(...this.position);
    sprite.renderOrder = this.renderOrder || 20;
    sprite.click = this.click;
    return sprite;
  }

  cameraUpdateScale() {
    this.viewer.cameraControl.controls.addEventListener('update', this.controlUpdateListener);
  }

  controlUpdateListener(cameraControl) {
    const distance = cameraControl.controls.target
      .getPosition()
      .distanceTo(this.entities[0].position);
    const vision = distance / 10;
    this.entities[0].scale.set(
      this.scale[0] * vision,
      this.scale[1] * vision,
      this.scale[2] * vision
    );
  }
}

export default Marker;
