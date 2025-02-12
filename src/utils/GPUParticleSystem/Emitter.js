/* eslint-disable no-unused-vars */
/* eslint-disable no-param-reassign */
import { Vector2, Vector3, Vector4 } from 'three';
import { BoxDistribution } from './distributions/BoxDistribution';
import { TextureName } from './constants/textures';
import { Modifiers } from './modifiers/Modifiers';

let ID = 0;
// eslint-disable-next-line import/prefer-default-export
export class Emitter {
  id = ID++;

  active = true;

  time = 0;

  particleCountChanged = false;

  // 生成参数
  spawn = {
    spawnRate: 1, // 每秒发射的粒子数量
    burstRate: 1, // 爆发
    maxAge: 1 // 粒子生命周期
  };

  // 初始位置
  positionInitial = {
    origin: new Vector3(0, 0, 0),
    distribution: new BoxDistribution(new Vector3(0, 0, 0), new Vector3(0, 0, 0)) // 位置分布
  };

  // 初始速度
  velocityInitial = {
    origin: new Vector3(0, 0, 0),
    distribution: new BoxDistribution(new Vector3(0, 0, 0), new Vector3(0, 0, 0)) // 速度分布
  };

  // 用来控制粒子速度的修改器（可以是噪声、力场等）
  velocityModifiers = new Modifiers();
  // activationWindow: ActivationWindow;

  uniforms = {
    uActivationWindow: {
      // 激活窗口的时间
      value: new Vector2(0, 0)
    },
    uEmitterIndexRange: {
      // 粒子索引的范围，用于在粒子系统中管理每个发射器的粒子索引
      value: new Vector2(0, 0)
    },
    uSpawnValue: {
      // 储粒子生成的相关参数（如生成速率、爆发速率和生命周期
      value: new Vector4(0, 0, 0, 0)
    }
  };

  // Temporary parameters to control SimplexNoise.
  // TODO:
  //  - Move these into a Modifier.
  tempNoiseParams = new Vector4(
    124, // uNoiseTime
    0.05, // uNoisePositionScale // 0.001
    100.0, // uNoiseVelocityScale
    0.0 // uNoiseTurbulance
  );

  tempNoiseScale = new Vector3(10.0, 75.0, 10.0);

  activationWindow;

  constructor(spawnRate, burstRate, maxAge) {
    this.spawnRate = spawnRate;
    this.burstRate = burstRate;
    this.maxAge = maxAge;
    console.log('emitter:', this);
  }

  get spawnRate() {
    return this.uniforms.uSpawnValue.value.x;
  }

  set spawnRate(rate) {
    this.uniforms.uSpawnValue.value.x = Math.max(0.01, rate);
    this.updateParticleCount();
  }

  get burstRate() {
    return this.uniforms.uSpawnValue.value.y;
  }

  set burstRate(rate) {
    this.uniforms.uSpawnValue.value.y = Math.max(1, rate);
    this.updateParticleCount();
  }

  get maxAge() {
    return this.uniforms.uSpawnValue.value.z;
  }

  set maxAge(age) {
    this.uniforms.uSpawnValue.value.z = Math.max(0.01, age);
    this.updateParticleCount();
  }

  get particleCount() {
    return this.uniforms.uSpawnValue.value.w;
  }

  set particleCount(count) {
    this.uniforms.uSpawnValue.value.w = count;
  }

  updateParticleCount() {
    const previousParticleCount = this.particleCount;

    this.particleCount = Math.max(
      4,
      Math.ceil(this.spawnRate) * Math.ceil(this.burstRate) * Math.ceil(this.maxAge)
    );

    this.particleCountChanged = previousParticleCount !== this.particleCount;
  }

  get uniformsMap() {
    const velocityModifierUniforms = {
      uNoiseParams: this.tempNoiseParams,
      uNoiseScale: this.tempNoiseScale
    };

    return {
      [TextureName.SPAWN]: {
        uSpawnRate: this.activationWindow.spawnRate,
        uBurstRate: this.activationWindow.burstRate,
        uMaxAge: this.activationWindow.maxAge,
        uEmitterActive: this.active
      },
      [TextureName.VELOCITY]: {
        uInitialValue: this.velocityInitial.origin,
        uDistributionMin: this.velocityInitial.distribution?.min,
        uDistributionMax: this.velocityInitial.distribution?.max,
        ...velocityModifierUniforms
      },
      [TextureName.POSITION]: {
        uInitialOrigin: this.positionInitial.origin,
        uDistributionMin: this.positionInitial.distribution?.min,
        uDistributionMax: this.positionInitial.distribution?.max
      }
    };
  }

  get defines() {
    return {};
  }

  addVelocityModifier(modifier, gpuParticleSystem) {
    this.velocityModifiers.add(modifier);
    gpuParticleSystem.emitterStore.updateEmitterIndices();
    gpuParticleSystem.emitterStore.assignModifierDefines();
    gpuParticleSystem.emitterStore.assignModifierUniforms();

    (gpuParticleSystem.dataTextureVariables[TextureName.VELOCITY]?.material).defines = {
      ...(gpuParticleSystem.dataTextureVariables[TextureName.VELOCITY]?.material).defines,
      ...gpuParticleSystem.emitterStore.defines[TextureName.VELOCITY]
    };

    Object.keys(gpuParticleSystem.emitterStore.uniformsVelocity).forEach(key => {
      const uniform = gpuParticleSystem.emitterStore.uniformsVelocity[key];
      (gpuParticleSystem.dataTextureVariables[TextureName.VELOCITY]?.material.uniforms)[key] =
        uniform;
    });

    console.log('gpuParticleSystem', gpuParticleSystem);
  }

  setIndexRange(startIndex) {
    this.uniforms.uEmitterIndexRange.value.set(startIndex, startIndex + this.particleCount - 1);

    this.particleCountChanged = false;
  }

  update(deltaTime, runTime, totalParticleCount) {
    this.velocityModifiers.update(deltaTime, runTime);
  }
}
