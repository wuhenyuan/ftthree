/* eslint-disable no-unused-vars */
/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-27 11:08:25
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 19:44:56
 * @FilePath: \ftthree\src\Entity\Other\weather.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  Mesh,
  // Vector3,
  Clock,
  PlaneGeometry,
  // MeshBasicMaterial,
  ShaderMaterial,
  AdditiveBlending,
  TextureLoader,
  MeshLambertMaterial,
  PointLight,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Points,
  Vector3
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
 * @returns {Weather} -返回降雨天气或者降雪天气
 * @version 2.0.0
 */
export default class WeatherNode extends BaseNode {
  static type = 'Weather2';

  constructor(options) {
    super();
    this.gpuParticleSystem = new GPUParticleSystem(this.app.renderer);
    this.rainEmitter = null;
    this.snowEmitter = null;
  }

  addThunder() {}

  addRain() {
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

    this.gpuParticleSystemute.addEmitter(this.rainEmitter);
    this.gpuParticleSystemute.setPositionBufferAttribute(); // 根据粒子数量构建空在位置数组备用
    this.gpuParticleSystemute.setUVBufferAttribute(); // 建粒子索引

    this.meshRenderer = new MeshRenderer(this.gpuParticleSystemute, RAINTEXTURE);

    this.add(this.meshRenderer.mesh);
  }

  addSnow() {
    const SNOWTEXTURE = new TextureLoader().load(snowTexture);
    this.snowEmitter = new Emitter(5000, 1, 5);
    this.snowEmitter.positionInitial.origin = new Vector3(0, 15, 0);
    this.snowEmitter.positionInitial.distribution = new BoxDistribution( // 位置分布
      new Vector3(-50, 0, -50),
      new Vector3(50, 0, 50)
    );
    this.snowEmitter.velocityInitial.origin = new Vector3(0, -4, 0);

    this.gpuParticleSystemute.addEmitter(this.snowEmitter);
    this.gpuParticleSystemute.setPositionBufferAttribute(); // 根据粒子数量构建空在位置数组备用
    this.gpuParticleSystemute.setUVBufferAttribute(); // 建粒子索引
    this.meshRenderer = new MeshRenderer(this.gpuParticleSystemute, SNOWTEXTURE);
    this.add(this.meshRenderer.mesh);
  }

  update() {}
}
