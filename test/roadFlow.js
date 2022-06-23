/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-22 10:59:08
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-23 18:18:34
 */
// import { BufferGeometryUtils } from 'three/examples/jsm/utils/BufferGeometryUtils';
import { MeshLine, MeshLineMaterial } from 'three.meshline';
import * as THREE from 'three';

export default class RoadFlow {
  constructor(option) {
    this.option = { ...option };
    this.mesh = null;
    this.createRoadFlowLine();
  }

  createRoadFlowLine() {
    const { width, color, path, canvas } = this.option;
    const geometry = RoadFlow.createLineGeometry(path);
    const meshLine = new MeshLine();
    meshLine.setGeometry(geometry);
    const material = this.getLineMaterial(width, color, canvas);
    this.mesh = new THREE.Mesh(meshLine.geometry, material);
    this.mesh.clock = new THREE.Clock();
  }

  getLineMaterial(width, linecolor, canvas) {
    this.resolution = new THREE.Vector2(canvas.clientWidth, canvas.clientHeight);
    return new MeshLineMaterial({
      useMap: false,
      color: new THREE.Color(linecolor),
      opacity: 1, // params.strokes ? .5 : 1,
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
}
