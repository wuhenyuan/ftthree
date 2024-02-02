import {
  Mesh,
  Clock,
  TextureLoader,
  RepeatWrapping,
  BufferGeometry,
  BufferAttribute,
  Vector2
} from 'three';

import { MeshLine, MeshLineMaterial } from 'three.meshline';
// import { Line2 } from 'three/examples/jsm/lines/Line2';
// import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial';
// import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry';
import Entity from '../entity';
import { extend } from '../../Util/common';
import roadPng from '../../assets/texture/road.png';
// 贴图飞线
class SpriteLine extends Entity {
  /**
   *
   * @description 贴图道路流动线
   * @param {object} options - 参数
   * @param {string} options.name - 图层名字
   * @param {number} options.speed - 流动速度
   * @param {number} options.lineWidth - 线宽度
   * @param {string} options.map - 贴图路径
   * @param {Array} options.path - 道路坐标数组
   * @param {Array} options.repeat - x轴平铺数量
   * @param {Array} options.color - x轴平铺数量
   */
  constructor(options) {
    const baseOpt = {
      name: 'spriteLine',
      speed: 0.1,
      lineWidth: 5,
      map: roadPng,
      path: []
    };
    const curOpt = { ...baseOpt, ...options };
    super('SpriteLine', curOpt);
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
    const { canvas } = this;
    if (!canvas) {
      // throw 'canvas not found';
    }
    const spriteLine = this.createSpriteLine();
    spriteLine.renderOrder = this.renderOrder;
    spriteLine.position.set(...this.position);
    this.entities.push(spriteLine);
    this.group.add(spriteLine);
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }

  createSpriteLine() {
    const { canvas, lineWidth, map, path, repeat, color } = this;
    const geometry = this.createLineGeometry(path);
    const meshLine = new MeshLine();
    meshLine.setGeometry(geometry);
    const material = this.getLineMaterial(lineWidth, map, repeat, color);
    material.uniforms.resolution.value.set(canvas.clientWidth, canvas.clientHeight);
    const spriteLine = new Mesh(meshLine.geometry, material);
    spriteLine.clock = new Clock();
    return spriteLine;
  }

  /**
   **
   *
   * @description 获取线的材质
   * @param {*} lineWidth - 线宽
   * @param {*} map - 纹理图路径
   * @param {*} repeat - x轴平铺数量
   * @param {*} color - 颜色
   * @returns {material} 材质
   */
  getLineMaterial(lineWidth, map, repeat, color) {
    const texture = new TextureLoader().load(map);
    texture.anisotropy = 16;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    return new MeshLineMaterial({
      map: texture,
      useMap: true,
      lineWidth,
      color,
      repeat: new Vector2(repeat, 1),
      sizeAttenuation: false,
      transparent: true,
      depthTest: true,
      polygonOffset: this.polygonOffset || 0,
      polygonOffsetUnits: this.polygonOffsetUnits || 0,
      polygonOffsetFactor: this.polygonOffsetFactor || 0
      // color
    });
  }

  /**
   **
   *
   * @param {*} path - 飞线路径
   * @returns {geometry}线几何
   */
  createLineGeometry(path) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(path), 3));
    return geometry;
  }

  update() {
    this.entities[0].material.uniforms.offset.value.x -=
      this.speed * this.entities[0].clock.getDelta();
  }
}

export default SpriteLine;
