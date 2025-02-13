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
  Clock,
  PlaneGeometry,
  MeshBasicMaterial,
  AdditiveBlending,
  TextureLoader,
  MeshLambertMaterial,
  PointLight,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  DoubleSide,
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
  GPUParticleSystem,
  AccelerationModifier,
  SimplexNoiseModifier,
  DragModifier,
  Emitter,
  PointsRenderer,
  SphereDistribution,
  LineDistribution,
  RandomDistribution,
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

  constructor(options) {
    super();

    this.gpuParticleSystem = options.gpuParticleSystem;
    this.rainEmitter = null;
    this.snowEmitter = null;

    this.previousTime = 0;
    this.manualTime = 0;
    this.frameNumber = 0;

    this.isSpaceEffectNode = true; // 标识
  }

  addThunder() {}

  addRain(gpuParticleSystem) {
    const RAINTEXTURE = new TextureLoader().load(rainTexture);
    this.rainEmitter = new Emitter(30000, 1, 3);
    this.rainEmitter.positionInitial.origin = new Vector3(0, 200, 0);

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

    this.meshRenderer = new MeshRenderer(gpuParticleSystem, RAINTEXTURE);

    this.add(this.meshRenderer.mesh);
  }

  addSnow(activeCamera) {
    const SNOWTEXTURE = new TextureLoader().load(snowTexture);
    this.snowEmitter = new Emitter(5000, 1, 5);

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

    this.accelerationModifier = new AccelerationModifier(new Vector3(10, 0, 0));
    this.noisemodifier = new SimplexNoiseModifier(
      new Vector4(
        4, // uNoiseTime
        20, // uNoisePositionScale // 0.001
        4, // uNoiseVelocityScale
        0.3 // uNoiseTurbulance
      ),
      new Vector3(1, 1, 1)
    );

    // const dragModifier = new DragModifier( 0.9 );
    this.snowEmitter.addVelocityModifier(this.noisemodifier, this.gpuParticleSystem);
    // emitter1.addVelocityModifier(accelerationModifier,gpuParticleSystem);
    // emitter1.addVelocityModifier(dragModifier,gpuParticleSystem);
  }

  update(deltaTime, time) {
    const t = time; // 时间戳毫秒转化为秒
    const dt = t - this.previousTime; // 计算当前帧与上一帧之间的时间增量 dt
    this.previousTime = t; // 更新 previousTime 为当前时间 t
    // manualTime 是一个手动控制的时间变量，用于在动画更新过程中累积时间增量。
    // 它的主要作用是提供一个连续的时间值，供粒子系统和其他动画组件使用，以确保动画的平滑和一致性。
    this.manualTime += dt; // 累加时间增量 dt 到 manualTime，用于手动控制时间。

    this.gpuParticleSystem.update(dt, this.manualTime);
    this.pointsRenderer.update(dt, this.manualTime);

    // meshRenderer.update(dt,manualTime)

    ++this.frameNumber;
  }
}

