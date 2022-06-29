/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-22 10:59:08
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-29 16:44:14
 */
// import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils';
import * as THREE from 'three';
import { MeshLine, MeshLineMaterial } from 'three.meshline';
import Entity from '../entity';
import { extend } from '../../Util/common';

class SoildLine extends Entity {
  /**
   * @description 道路实线
   * @param {object} options
   * @param {string} options.name - 道路名称
   * @param {number} options.lineWidth - 道路宽度
   * @param {Array} options.path -  坐标数组
   * @param {HTMLCanvasElement} options.canvas - 画布
   * @param {*} options.color - 道路实线颜色
   * @param {*} options.polygonOffset - 立方体偏移
   */
  constructor(options) {
    const baseOpt = {
      name: 'soildLine'
    };
    const curOpt = { ...baseOpt, ...options };
    super('SoildLine', curOpt);
    extend(this, curOpt);
    this.option = { ...options };
    this.mesh = null;
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.name += this.createUuid();
    const { width, color, path, canvas } = this.option;
    const geometry = SoildLine.createLineGeometry(path);
    const meshLine = new MeshLine();
    meshLine.setGeometry(geometry);
    const material = this.getLineMaterial(width, color, canvas);
    material.polygonOffset = this.polygonOffset;
    material.polygonOffsetUnits = this.polygonOffsetUnits;
    material.polygonOffsetFactor = this.polygonOffsetFactor;
    material.depthTest = 0;
    const mesh = new THREE.Mesh(meshLine.geometry, material);
    mesh.clock = new THREE.Clock();
    mesh.renderOrder = this.renderOrder;
    mesh.name = this.name;
    this.entities.push(mesh);
    this.viewer.scene.add(mesh);
  }

  getLineMaterial(width, linecolor, canvas) {
    this.resolution = new THREE.Vector2(canvas.clientWidth, canvas.clientHeight);
    return new MeshLineMaterial({
      useMap: false,
      color: new THREE.Color(linecolor),
      opacity: 1,
      dashArray: 0,
      dashOffset: 0,
      dashRatio: 0.5,
      lineWidth: width,
      depthWrite: false,
      depthTest: !0,
      transparent: true,
      sizeAttenuation: false,
      resolution: this.resolution,
      side: THREE.DoubleSide
    });
  }

  static createLineGeometry(path) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(path), 3));
    return geometry;
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
  }
}

export default SoildLine;
