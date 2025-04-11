/* eslint-disable lines-between-class-members */
/* eslint-disable import/prefer-default-export */
import {
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  // MeshBasicMaterial,
  PlaneGeometry,
  Vector3
} from 'three';
import { MeshBasicMaterial } from './materials/MeshBasicMaterial';

export class MeshRenderer {
  compute;
  geometry;
  material;
  mesh;
  dummyMatrix;
  dummyPosition;
  worldOffset;
  rotationAngles;

  constructor(compute, texture) {
    this.compute = compute;

    // 替换为小球或平面几何体
    // const baseGeometry = new SphereGeometry(3, 16, 16); // 小球（半径 0.05）
    // const baseGeometry = new PlaneGeometry(4,16,1, 1); // 小平面
    const baseGeometry = new PlaneGeometry(0.4, 1.6, 1, 1); // 小平面
    // const baseGeometry = new BoxGeometry(4, 16, 0.1); //
    // const baseGeometry = new PlaneGeometry(10,40,10, 10); // 小平面

    this.geometry = baseGeometry;

    this.worldOffset = new Vector3(0, 0, 0); // 世界坐标偏移量

    const material2 = new MeshBasicMaterial(texture);
    this.material = material2;

    this.mesh = new InstancedMesh(this.geometry, this.material, compute.particleCount);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    // this.mesh.visible = false;
    this.mesh.renderOrder = 9999;

    // 存储每个粒子的旋转角度
    this.rotationAngles = new Float32Array(compute.particleCount);
    this.generateRandomRotations(); // 生成随机旋转角度

    // 临时存储单个粒子的变换
    this.dummyMatrix = new Matrix4();
    this.dummyPosition = new Vector3();
    this.updateBufferAttributes();

    // 应用初始的旋转角度到变换矩阵
    // this.applyInitialRotations();
  }

  applyInitialRotations() {
    const positionAttr = this.compute.bufferAttributes.position;

    if (!positionAttr || positionAttr.length / 3 !== this.mesh.count) {
      console.error('Position attribute does not match instance count!');
      return;
    }

    for (let i = 0; i < this.mesh.count; i++) {
      const rotationAngle = this.rotationAngles[i];
      const rotationMatrix = new Matrix4().makeRotationY(rotationAngle);
      this.dummyMatrix.multiply(rotationMatrix);

      this.mesh.setMatrixAt(i, this.dummyMatrix);
    }

    this.mesh.instanceMatrix.needsUpdate = true; // 确保更新矩阵
    console.log('Initial matrices applied with random rotations.');
  }

  generateRandomRotations() {
    for (let i = 0; i < this.compute.particleCount; i++) {
      // 为每个粒子生成一个随机旋转角度
      this.rotationAngles[i] = Math.random() * Math.PI * 2; // 随机旋转角度
    }
  }

  updateTextureUniforms() {
    this.material.uniforms.tPosition.value = this.compute.tPositionTexture;
    this.material.uniforms.tVelocity.value = this.compute.tVelocityTexture;
    this.material.uniforms.tSpawn.value = this.compute.tSpawnTexture;
  }

  updateBufferAttributes() {
    const uvAttr = this.compute.bufferAttributes.uvs;
    if (!uvAttr || uvAttr.length / 2 !== this.mesh.count) {
      console.error('UV attribute does not match instance count!');
    }
    this.mesh.geometry.setAttribute('particleUV', new InstancedBufferAttribute(uvAttr, 2));
    this.mesh.geometry.setAttribute(
      'rotationAngle',
      new InstancedBufferAttribute(this.rotationAngles, 1)
    );
    this.mesh.geometry.attributes.rotationAngle.needsUpdate = true;
    this.mesh.geometry.attributes.particleUV.needsUpdate = true;
  }

  update(deltaTime, runTime) {
    if (this.material && this.material.uniforms && this.geometry) {
      this.material.uniforms.uTime.value.set(deltaTime, runTime);
      this.updateTextureUniforms();
    }
  }
}
