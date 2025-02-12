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

    // const material3 = new MeshBasicMaterial({
    //     transparent: true,
    //     opacity:0.8,
    //     map: texture,
    //     depthWrite: false,
    // })
    // this.material = material3;

    // material3.onBeforeCompile =  (shader)=> {
    //     const getFoot = `

    //         uniform sampler2D tPosition;
    //         uniform sampler2D tVelocity;
    //         uniform sampler2D tSpawn;
    //         varying vec4 vSpawn;
    //         uniform vec3 worldOffset;
    //         attribute vec2 particleUV;

    //         #include <common>
    //         float angle(float x, float y){
    //             return atan(y, x);
    //         }

    //         vec2 getFoot(vec2 camera, vec2 normal, vec2 pos){
    //             vec2 position;
    //             float distanceLen = distance(pos, normal);
    //             float a = angle(camera.x - normal.x, camera.y - normal.y);

    //             if (pos.x > normal.x) {
    //                 a -= 0.785;
    //             } else {
    //                 a += 0.785;
    //             }

    //             position.x = cos(a) * distanceLen;
    //             position.y = sin(a) * distanceLen;

    //             return position + normal;
    //         }
    //     `;

    //     const begin_vertex = `
    //         vec3 particlePosition = texture2D( tPosition, particleUV ).xyz;
    //         vec4 particleSpawn = texture2D( tSpawn, particleUV );

    //         vSpawn = particleSpawn;

    //         //todo 后续扩展
    //         float age = particleSpawn.x;
    //         float maxAge = particleSpawn.y;
    //         float alive = particleSpawn.z;
    //         float index = particleSpawn.w;
    //         float normalisedAge = age / maxAge;
    //         float invertedNormalisedAge = 1.0 - normalisedAge;

    //         vec2 foot = getFoot(vec2(cameraPosition.x, cameraPosition.z), vec2(normal.x, normal.z), vec2(position.x, position.z));
    //         vec3 transformed = vec3(foot.x, position.y, foot.y);

    //         transformed = vec3( transformed + particlePosition +cameraPosition);
    //     `;

    //     shader.vertexShader = shader.vertexShader.replace(
    //         "#include <common>",
    //         getFoot
    //     );
    //     shader.vertexShader = shader.vertexShader.replace(
    //         "#include <begin_vertex>",
    //         begin_vertex
    //     );

    //     shader.fragmentShader = shader.fragmentShader.replace(
    //         `#include <common>`,
    //         `
    //         varying vec4 vSpawn;
    //         #include <common>
    //         `
    //     );
    //     shader.fragmentShader = shader.fragmentShader.replace(
    //         `void main() {`,
    //         `
    //         void main() {
    //             if( vSpawn.x == 0.0 ) {
    //                 discard;
    //             }
    //         `
    //     );
    //     shader.uniforms.tPosition = {value:this.compute.tPositionTexture}
    //     shader.uniforms.tVelocity = {value:this.compute.tVelocityTexture}
    //     shader.uniforms.tSpawn = {value:this.compute.tSpawnTexture}
    //     shader.uniforms.uTime = {  value: new Vector2() }
    //     this.material.uniforms = shader.uniforms;
    //     // material3.userData.uniforms = shader.uniforms;
    // };

    const material2 = new MeshBasicMaterial(texture);
    this.material = material2;

    // @ts-ignore
    // this.material = material3;

    this.mesh = new InstancedMesh(this.geometry, this.material, compute.particleCount);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;

    // 存储每个粒子的旋转角度
    this.rotationAngles = new Float32Array(compute.particleCount);
    this.generateRandomRotations(); // 生成随机旋转角度

    // 临时存储单个粒子的变换
    this.dummyMatrix = new Matrix4();
    this.dummyPosition = new Vector3();
    this.updateBufferAttributes();

    // 应用初始的旋转角度到变换矩阵
    this.applyInitialRotations();
    // this.applyInitialTransformations();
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
