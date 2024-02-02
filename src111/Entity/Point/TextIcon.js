/*
 * @Description:
 * @Autor: cy
 * @Date: 2021-07-01 14:55:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-04-07 18:17:24
 */
import {
  TextureLoader,
  PlaneBufferGeometry,
  Mesh,
  MeshBasicMaterial,
  sRGBEncoding,
  DoubleSide,
  Texture
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class TextIcon extends Entity {
  /**
   * @param {object} opts - 参数
   * @param {number} opts.fontLeft -  数组,左右滚动范围
   * @param {string} opts.fontTop - 数组,上下滚动范围。
   * @param {number} opts.speed -  -  数字,滚动速度
   * @param {number} opts.repeat - 数组,重复和翻转。
   * @param {string} opts.backboard - 字符串，背景图路径。
   * @param {string} opts.texts - 文本内容。
   * @param {string} opts.position - 文本坐标数组
   * @param {boolean} opts.enabled - 布尔值,对应的id号开启或关闭，如false则fontLeft、fontTop、speed不起作用。
   */

  constructor(obj) {
    const defaultOpt = {
      name: 'textIcon',
      fontLeft: [30, -250], // 文字左缩进范围
      fontTop: [-5, -5], // 文字上缩进范围
      speed: 1, // 移动字幕速度
      repeat: [1, 1], // 重复和翻转
      enabled: false, // 开启或关闭
      backboard: '',
      position: [0, 0, 0],
      texts: ''
    };
    const curOpt = { ...defaultOpt, ...obj };
    super('textIcon', curOpt);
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

    const img = new Image();
    img.src = this.backboard;
    img.onload = () => {
      const coeff = img.width / img.height;
      this.addIcon(coeff);
    };
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
  }

  addIcon(coeff) {
    const Lmap = new TextureLoader().load(this.backboard);
    Lmap.encoding = sRGBEncoding;
    const mesh = new Mesh(
      new PlaneBufferGeometry(10 * coeff, 10),
      new MeshBasicMaterial({
        map: Lmap,
        color: this.color,
        transparent: true,
        alphaTest: 0.01
      })
    );
    mesh.position.set(...this.position);
    mesh.scale.set(this.scale, this.scale, this.scale);
    mesh.name = this.name;
    mesh.name.scale = this.scale;
    mesh.name.fold = [];
    mesh.name.color = this.color;
    mesh.renderOrder = -1;
    this.entities.push(mesh);
    this.group.add(mesh);

    const text = document.createElement('canvas');
    const xc = text.getContext('2d');
    text.width = 256 * coeff;
    text.height = 256;

    xc.fillText(this.texts, this.fontLeft, this.fontTop + this.fontSpace);

    const txtTexture = new Texture(text);
    const txtMaterial = new MeshBasicMaterial({
      transparent: true,
      map: txtTexture,
      depthWrite: false,
      alphaTest: 0.1,
      side: DoubleSide
    });
    txtMaterial.map.needsUpdate = true;
    const TXTGeometry = new PlaneBufferGeometry(10 * coeff, 10);
    const txtPlane = new Mesh(TXTGeometry, txtMaterial);
    txtPlane.position.set(...this.position);
    txtPlane.scale.set(this.scale, this.scale, this.scale);
    txtPlane.renderOrder = 2;
    this.entities.push(mesh);
    this.group.add(mesh);
  }
}

export default TextIcon;
