/* eslint-disable no-unused-vars */
/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 19:44:56
 * @FilePath: \ftthree\src\Entity\Other\weather.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHe ader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  Mesh,
  // Vector3,
  TextureLoader,
  Vector4,
  Vector3
  // ConstantColorFactor
  // Box3,
  // BufferAttribute
  // RGBAFormat
} from 'three';
import BaseNode from '../BaseNode';
import rainTexture from '../../../assets/texture/rain.png';
import snowTexture from '../../../assets/texture/snow.png';
import {
  AccelerationModifier,
  SimplexNoiseModifier,
  Emitter,
  PointsRenderer,
  BoxDistribution,
  MeshRenderer
} from '../../../utils/GPUParticleSystem/index';

/**
 * @description 降雨天气或者降雪天气
 * @returns {Weather2} -返回降雨天气或者降雪天气
 * @version 2.0.0
 */
export default class WeatherNode2 extends BaseNode {
  static type = 'Weather2';

  constructor() {
    super();

    this.gpuParticleSystem = null;
    this.rainEmitter = null;
    this.snowEmitter = null;

    this.previousTime = 0;
    this.manualTime = 0;
    this.frameNumber = 0;
    this._snowStrength = 0;
    this._globalWindSpeed = 0;
    this._globalWindDirection = 0;
    this._rainMesh = null;
    this._snowMesh = null;

    this.isSpaceEffectNode = true; // 标识
  }

  get globalWindDirection() {
    return this._globalWindDirection;
  }

  set globalWindDirection(value) {
    this._globalWindDirection = value;

    const radians = value * (Math.PI / 180); // 角度转弧度
    const x = Math.cos(radians); // 计算 x 分量
    const z = Math.sin(radians); // 计算 z 分量
    if (this.weatherType === 'snow' && this.snowAccelerationModifier) {
      this.snowAccelerationModifier.uniforms.uModAcceleration.value.setX(x);
      this.snowAccelerationModifier.uniforms.uModAcceleration.value.setZ(z);
    } else if (this.weatherType === 'rain' && this.rainAccelerationModifier) {
      // console.log('x', x);
      // console.log('z', z);
      this.rainAccelerationModifier.uniforms.uModAcceleration.value.setX(x * 100);
      this.rainAccelerationModifier.uniforms.uModAcceleration.value.setZ(z * 100);
    }
  }

  get globalWindSpeed() {
    return this._globalWindSpeed;
  }

  set globalWindSpeed(value) {
    this._globalWindSpeed = value;
    const normalizedSpeed = value / 50; // 归一化到 [0,1]

    if (this.weatherType === 'snow' && this.snowAccelerationModifier) {
      this.snowAccelerationModifier.uniforms.uModAcceleration.value.setY(normalizedSpeed);
    } else if (this.weatherType === 'rain' && this.rainAccelerationModifier) {
      console.log('normalizedSpeed', normalizedSpeed);
      this.rainAccelerationModifier.uniforms.uModAcceleration.value.setY(normalizedSpeed * 20);
    }
  }

  set weatherType(value) {
    this._weatherType = value;
  }

  get weatherType() {
    return this._weatherType;
  }

  set snowStrength(value) {
    this._snowStrength = value;
  }

  get snowStrength() {
    return this._snowStrength;
  }

  set rainStrength(value) {
    this._rainStrength = value;
  }

  get rainStrength() {
    return this._rainStrength;
  }

  set rainMesh(value) {
    this._rainMesh = value;
  }

  get rainMesh() {
    return this._rainMesh;
  }

  set snowMesh(value) {
    this._snowMesh = value;
  }

  get snowMesh() {
    return this._snowMesh;
  }

  addThunder() {}

  addRain(rainGpuParticleSystem) {
    this.gpuParticleSystem = rainGpuParticleSystem;
    const RAINTEXTURE = new TextureLoader().load(rainTexture);
    this.rainEmitter = new Emitter(40000, 1, 3);
    this.rainEmitter.positionInitial.origin = new Vector3(0, 100, 0);

    this.rainEmitter.positionInitial.distribution = new BoxDistribution( // 位置分布
      new Vector3(-200, 0, -200),
      new Vector3(200, 0, 200)
    );
    this.rainEmitter.velocityInitial.origin = new Vector3(0, -100, 0);
    this.rainEmitter.velocityInitial.distribution = new BoxDistribution(
      new Vector3(0, -100, 0),
      new Vector3(0, -100, 0)
    );

    this.gpuParticleSystem.addEmitter(this.rainEmitter);
    this.gpuParticleSystem.setPositionBufferAttribute(); // 根据粒子数量构建空在位置数组备用
    this.gpuParticleSystem.setUVBufferAttribute(); // 建粒子索引

    this.meshRenderer = new MeshRenderer(this.gpuParticleSystem, RAINTEXTURE);

    this.add(this.meshRenderer.mesh);
    this.rainMesh = this.meshRenderer.mesh;

    // 风向风速度
    this.rainAccelerationModifier = new AccelerationModifier(new Vector3(1, 0, 0));
    this.rainNoisemodifier = new SimplexNoiseModifier(
      new Vector4(
        6, // uNoiseTime
        18, // uNoisePositionScale // 0.001
        3, // uNoiseVelocityScale
        1.5 // uNoiseTurbulance
      ),
      new Vector3(1, 1, 1)
    );

    this.rainEmitter.addVelocityModifier(this.rainNoisemodifier, this.gpuParticleSystem);
    this.rainEmitter.addVelocityModifier(this.rainAccelerationModifier, this.gpuParticleSystem);
  }

  addSnow(snowGpuParticleSystem, activeCamera) {
    this.gpuParticleSystem = snowGpuParticleSystem;
    const SNOWTEXTURE = new TextureLoader().load(snowTexture);
    this.snowEmitter = new Emitter(7000, 1, 5);

    this.snowEmitter.positionInitial.origin = new Vector3(0, 15, 0);
    this.snowEmitter.positionInitial.distribution = new BoxDistribution( // 位置分布
      new Vector3(-50, 0, -50),
      new Vector3(50, 0, 50)
    );
    this.snowEmitter.velocityInitial.origin = new Vector3(0, -4, 0);

    this.gpuParticleSystem.addEmitter(this.snowEmitter);
    this.gpuParticleSystem.setPositionBufferAttribute(); // 根据粒子数量构建空在位置数组备用
    this.gpuParticleSystem.setUVBufferAttribute(); // 建粒子索引
    this.pointsRenderer = new PointsRenderer(this.gpuParticleSystem, SNOWTEXTURE, activeCamera);
    this.add(this.pointsRenderer.mesh);
    this.snowMesh = this.pointsRenderer.mesh;
    console.log('snowMesh', this.snowMesh);

    this.snowAccelerationModifier = new AccelerationModifier(new Vector3(0, 1, 0));
    this.snowNoisemodifier = new SimplexNoiseModifier(
      new Vector4(
        4, // uNoiseTime
        20, // uNoisePositionScale // 0.001
        4, // uNoiseVelocityScale
        0.3 // uNoiseTurbulance
      ),
      new Vector3(1, 1, 1)
    );

    // const dragModifier = new DragModifier( 0.9 );
    this.snowEmitter.addVelocityModifier(this.snowNoisemodifier, this.gpuParticleSystem);
    this.snowEmitter.addVelocityModifier(this.snowAccelerationModifier, this.gpuParticleSystem);
    // emitter1.addVelocityModifier(dragModifier,gpuParticleSystem);
  }

  removeRain() {
    if (this.meshRenderer.mesh) this.remove(this.meshRenderer.mesh);
    if (this.meshRenderer && this.meshRenderer.mesh) {
      this.remove(this.meshRenderer.mesh);

      if (this.meshRenderer.mesh.geometry) {
        this.meshRenderer.mesh.geometry.dispose();
      }
      if (this.meshRenderer.mesh.material) {
        if (Array.isArray(this.meshRenderer.mesh.material)) {
          this.meshRenderer.mesh.material.forEach(mat => mat.dispose());
        } else {
          this.meshRenderer.mesh.material.dispose();
        }
      }
    }
    this.gpuParticleSystem = null;
    this.rainEmitter = null;
    this.meshRenderer = null;
  }

  removeSnow() {
    if (this.pointsRenderer && this.pointsRenderer.mesh) {
      this.remove(this.pointsRenderer.mesh);

      if (this.pointsRenderer.mesh.geometry) {
        this.pointsRenderer.mesh.geometry.dispose();
      }
      if (this.pointsRenderer.mesh.material) {
        if (Array.isArray(this.pointsRenderer.mesh.material)) {
          this.pointsRenderer.mesh.material.forEach(mat => mat.dispose());
        } else {
          this.pointsRenderer.mesh.material.dispose();
        }
      }
    }

    // 清空粒子系统相关数据
    this.gpuParticleSystem = null;
    this.snowEmitter = null;
    this.pointsRenderer = null;
    this.noisemodifier = null;
  }

  update(deltaTime, time) {
    const t = time; // 时间戳毫秒转化为秒
    const dt = t - this.previousTime; // 计算当前帧与上一帧之间的时间增量 dt
    this.previousTime = t; // 更新 previousTime 为当前时间 t
    // manualTime 是一个手动控制的时间变量，用于在动画更新过程中累积时间增量。
    // 它的主要作用是提供一个连续的时间值，供粒子系统和其他动画组件使用，以确保动画的平滑和一致性。
    this.manualTime += dt; // 累加时间增量 dt 到 manualTime，用于手动控制时间。

    if (this.gpuParticleSystem) {
      if (this.weatherType === 'snow' && this.pointsRenderer) {
        this.gpuParticleSystem.update(dt, this.manualTime);
        this.pointsRenderer.update(dt, this.manualTime, this.snowStrength);
      } else if (this.weatherType === 'rain' && this.meshRenderer) {
        this.gpuParticleSystem.update(dt, this.manualTime);
        this.meshRenderer.update(dt, this.manualTime);
      }
    }

    ++this.frameNumber;
  }
}
