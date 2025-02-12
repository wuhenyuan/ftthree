/* eslint-disable lines-between-class-members */
import {
  BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Matrix4,
  Vector3
} from 'three';
import { MeshBasicMaterial } from './materials/MeshBasicMaterial';

// eslint-disable-next-line import/prefer-default-export
export class InstancedBufferRenderer {
  compute;
  geometry;
  material;
  mesh;
  dummyMatrix;
  worldOffset;

  constructor(compute, texture) {
    this.compute = compute;

    // 创建基本几何体
    const baseGeometry = new BufferGeometry();
    const vertices = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]);
    const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);
    baseGeometry.setAttribute('position', new InstancedBufferAttribute(vertices, 3));
    baseGeometry.setIndex(indices);

    // 创建实例化几何体
    this.geometry = new InstancedBufferGeometry();
    this.geometry.index = baseGeometry.index;
    this.geometry.attributes.position = baseGeometry.attributes.position;

    // 定义粒子的实例化属性（如偏移、缩放等）
    const offsets = new Float32Array(compute.particleCount * 3);
    for (let i = 0; i < compute.particleCount; i++) {
      offsets[i * 3] = Math.random() * 10 - 5;
      offsets[i * 3 + 1] = Math.random() * 10 - 5;
      offsets[i * 3 + 2] = Math.random() * 10 - 5;
    }
    this.geometry.setAttribute('offset', new InstancedBufferAttribute(offsets, 3));

    // 创建材质
    this.material = new MeshBasicMaterial(texture);

    // 创建实例化网格
    this.mesh = new InstancedMesh(this.geometry, this.material, compute.particleCount);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);

    this.dummyMatrix = new Matrix4();
    this.worldOffset = new Vector3(0, 0, 0);

    this.updateInstanceMatrices();
  }

  updateInstanceMatrices() {
    for (let i = 0; i < this.mesh.count; i++) {
      this.dummyMatrix.identity();
      this.dummyMatrix.setPosition(
        this.geometry.attributes.offset.array[i * 3],
        this.geometry.attributes.offset.array[i * 3 + 1],
        this.geometry.attributes.offset.array[i * 3 + 2]
      );
      this.mesh.setMatrixAt(i, this.dummyMatrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
  }

  update(deltaTime, runTime) {
    if (this.material.uniforms) {
      this.material.uniforms.uTime.value.set(deltaTime, runTime);
    }
    this.updateInstanceMatrices();
  }
}
