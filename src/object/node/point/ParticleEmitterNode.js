import {
  BufferGeometry,
  Float32BufferAttribute,
  Matrix4,
  InstancedBufferAttribute,
  InstancedMesh,
  ShaderMaterial,
  DoubleSide,
  TextureLoader
} from 'three';
import Particle from '../../point/Particle';
import BaseNode from '../BaseNode';
// import pointPng from '../../src/assets/texture/point.png';
import pointPng from '../../../assets/texture/point.png';

const spriteGeometry = new BufferGeometry();
spriteGeometry.setAttribute(
  'position',
  new Float32BufferAttribute(
    new Float32Array([-0.5, 0.5, 0.0, 0.5, 0.5, 0.0, -0.5, -0.5, 0.0, 0.5, -0.5, 0.0]),
    3,
    false
  )
);
spriteGeometry.setAttribute(
  'uv',
  new Float32BufferAttribute(new Float32Array([0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 1.0, 0.0]), 2, false)
);
spriteGeometry.setIndex([0, 2, 1, 2, 3, 1]);

/**
 * @private
 * @param {ParticleEmitter} emitter
 */
function updateParticlePool(emitter) {
  const particleEstimate = Math.ceil(emitter.emissionRate * emitter.maximumParticleLifetime);
  const particles = emitter._particles;
  const particlePool = emitter._particlePool;
  const numToAdd = Math.max(0, particleEstimate - particles.length - particlePool.length);

  for (let i = 0; i < numToAdd; i++) {
    const particle = new Particle();
    particlePool.push(particle);
  }

  // eslint-disable-next-line no-param-reassign
  emitter._particleEstimate = particleEstimate;
}

/**
 * @private
 * @param {ParticleEmitter} emitter
 * @param {Particle} particle
 */
function addParticleToPool(emitter, particle) {
  emitter._particlePool.push(particle);
}

/**
 * @private
 * @param {ParticleEmitter} emitter
 * @param emitters
 * @param {number} dt
 */
function calculateNumberToAdd(emitters, dt) {
  const emitter = emitters;
  if (emitter._isCompleted) {
    return 0;
  }

  // eslint-disable-next-line no-param-reassign
  dt %= emitter.emissionRate;

  const v = dt * emitter.emissionRate;
  let numToAdd = Math.floor(v);
  emitter._carryOver += v - numToAdd;
  if (emitter._carryOver > 1.0) {
    numToAdd++;
    emitter._carryOver -= 1.0;
  }

  return numToAdd;
}

/**
 * @private
 * @param {ParticleEmitter} emitter
 */
function getOrCreateParticle(emitter) {
  let particle = emitter._particlePool.pop();
  if (!particle) {
    particle = new Particle();
  }
  return particle;
}

/**
 * @private
 * @param {ParticleEmitter} emitter
 * @param {Particle} points
 */
function addNewParticle(emitter, points) {
  // 更新一些会自动随着时间更新的属性
  const particle = points;
  particle.life =
    emitter.minimumParticleLifetime +
    Math.random() * (emitter.maximumParticleLifetime - emitter.minimumParticleLifetime);
  particle._age = 0.0;
  particle._normalizedAge = 0.0;

  emitter._particles.push(particle);
}

/**
 * @private
 * @param {ParticleEmitter} particleEmitter
 */
function updateInstanceAttributes(particleEmitter) {
  const particles = particleEmitter._particles;
  // console.log(particles);

  /** @type {{ [key: string]: InstancedBufferAttribute }} */
  const customInstanceAttributes = {};
  // eslint-disable-next-line no-restricted-syntax
  for (const propertyName in particleEmitter.customParticleProperties) {
    // eslint-disable-next-line no-prototype-builtins
    if (particleEmitter.customParticleProperties.hasOwnProperty(propertyName)) {
      const instanceAttribute = particleEmitter._instancedMesh.geometry.getAttribute(propertyName);
      customInstanceAttributes[propertyName] = instanceAttribute;
    }
  }

  for (let i = 0; i < particles.length; i++) {
    const particle = particles[i];
    // eslint-disable-next-line no-use-before-define
    scratchTransform.compose(particle.position, particle.rotation, particle.scale);

    // eslint-disable-next-line no-use-before-define
    particleEmitter._instancedMesh.setMatrixAt(i, scratchTransform);
    // eslint-disable-next-line no-param-reassign
    particleEmitter._instancedMesh.instanceMatrix.needsUpdate = true;

    particleEmitter._instancedMesh.setColorAt(i, particle.color);
    // eslint-disable-next-line no-param-reassign
    particleEmitter._instancedMesh.instanceColor.needsUpdate = true;

    const particleCustomProperties = particle.customProperties;
    // eslint-disable-next-line no-restricted-syntax
    for (const attributeName in customInstanceAttributes) {
      // eslint-disable-next-line no-prototype-builtins
      if (customInstanceAttributes.hasOwnProperty(attributeName)) {
        const instanceAttribute = customInstanceAttributes[attributeName];
        const particleCustomProperty = particleCustomProperties[attributeName];

        if (particleCustomProperty === undefined || particleCustomProperty === null) {
          continue;
        }

        switch (instanceAttribute.itemSize) {
          case 1:
            instanceAttribute.array[i] = particleCustomProperty;
            break;
          case 2:
            instanceAttribute.array[2 * i] = particleCustomProperty.x;
            instanceAttribute.array[2 * i + 1] = particleCustomProperty.y;
            break;
          case 3:
            instanceAttribute.array[3 * i] = particleCustomProperty.x;
            instanceAttribute.array[3 * i + 1] = particleCustomProperty.y;
            instanceAttribute.array[3 * i + 2] = particleCustomProperty.z;
            break;
          case 4:
            instanceAttribute.array[4 * i] = particleCustomProperty.x;
            instanceAttribute.array[4 * i + 1] = particleCustomProperty.y;
            instanceAttribute.array[4 * i + 2] = particleCustomProperty.z;
            instanceAttribute.array[4 * i + 3] = particleCustomProperty.w;
            break;
          default:
            break;
        }
        instanceAttribute.needsUpdate = true;
      }
    }
  }
}

const getDefaultMaterial = () => {
  const material = new ShaderMaterial({
    uniforms: {
      map: { value: undefined },
      fireFlipbook: { value: undefined },
      time: { value: 0.0 },
      frameIndex: { value: 0 },
      startFrame: { value: Math.floor(Math.random() * 36) }
    },
    /* glsl */
    vertexShader: `
    precision highp float;
    attribute float opacity;
    varying vec3 vColor;
    varying vec2 vUv;
    varying float vOpacity;

    void main() {
      vUv = uv;
      vUv.y = 1.0 - vUv.y;
      #ifdef USE_INSTANCING_COLOR
        vColor = instanceColor;
      #endif
      vOpacity = opacity;
      mat4 resetMatrix = mat4(modelViewMatrix * instanceMatrix);
      resetMatrix[0][0] = instanceMatrix[0][0];
      resetMatrix[0][1] = 0.0;
      resetMatrix[0][2] = 0.0;
      resetMatrix[1][0] = 0.0;
      resetMatrix[1][1] = instanceMatrix[1][1];
      resetMatrix[1][2] = 0.0;
      resetMatrix[2][0] = 0.0;
      resetMatrix[2][1] = 0.0;
      resetMatrix[2][2] = instanceMatrix[2][2];
      gl_Position = projectionMatrix * resetMatrix * vec4( position, 1.0 );
    }
  `,
    /* glsl */
    fragmentShader: `
    precision highp float;
    uniform sampler2D map;
    uniform sampler2D fireFlipbook;
    uniform float time;
    uniform float frameIndex;
    uniform float startFrame;
    varying vec2 vUv;
    varying vec3 vColor;
    varying float vOpacity;

    void main() {
      vec4 diffuseColor = texture2D( map, vUv );
      gl_FragColor = diffuseColor * vec4(vColor, vOpacity);
      gl_FragColor *= vec4(vColor, vOpacity);

      // gl_FragColor = vec4(vUv, 0, 1);
    }
  `,
    side: DoubleSide,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });

  return material;
};

/**
 * @typedef {object} ParticleEmitterOptions
 * @property {THREE.Material} material 粒子的材质
 * @property {THREE.BufferGeometry} [geometry] 缺省则使用一个范围在 [-0.5, 0.5] 的平面作为几何
 * @property {number} [lifetime=Number.MAX_VALUE] emitter 的生命周期
 * @property {number} [emissionRate=5] emitter 每秒发射的粒子数
 * @property {number} [minimumParticleLifetime=5] 粒子的最小生命周期
 * @property {number} [maximumParticleLifetime=5] 粒子的最大生命周期
 * @property {boolean} [loop=true] emitter 到了生命周期后是否循环
 */

/**
 * 支持浮点数，对应着色器的 <code>float</code>、<code>vec2</code>、<code>vec3</code>、<code>vec4</code>
 *
 * @typedef {object} CustomParticleProperty
 * @property {number} [itemSize] 属性的分量数，只能是 1、2、3 或 4
 */

export default class ParticleEmitterNode extends BaseNode {
  /**
   * 一个抽象类，所有的 emitter 都应该继承自该类，见 {@link DirectionParticleEmitter} 和 {@link BoxParticleEmitter}
   *
   * @param {ParticleEmitterOptions} parameters
   */
  constructor(parameters = {}) {
    super();
    this.geometry = parameters.geometry;
    this.material = parameters.material ?? getDefaultMaterial();

    this.lifetime = parameters.lifetime ?? Number.MAX_VALUE;
    this.loop = parameters.loop ?? true;
    this._emissionRate = parameters.emissionRate ?? 5;
    this._minimumParticleLifetime = parameters.minimumParticleLifetime ?? 5;
    this._maximumParticleLifetime = parameters.maximumParticleLifetime ?? 100;
    // this._maxCount = Math.ceil(this.emissionRate * this.maximumParticleLifetime);
    this._maxCount = 200;

    /**
     * 手动设置粒子属性
     *
     * @type {(particle: Particle, dt: number) => void}
     * @example
     * emitter.particleUpdateCallback = (particle, dt) => {
     *   particle.position.x += dt;
     * };
     */
    this.particleUpdateCallback = null;

    /**
     * 声明粒子具有的自定义属性
     *
     * @type {{ [propertyName: string]: CustomParticleProperty }}
     */
    this.customParticleProperties = {};

    /** @private @type {number} */
    this._currentTime = 0.0;
    /** @private @type {Particle[]} */
    this._particles = [];
    /** @private @type {Particle[]} */
    this._particlePool = [];
    this._particlePoolNeedsUpdate = true;
    this._particleEstimate = 0;
    this._isCompleted = false;
    this._carryOver = 0.0;

    this.textureLoader = new TextureLoader();
    this.map = pointPng;
    // this._recreateInstancedMesh(this.geometry, this.material, this._maxCount);
  }

  /**
   * 粒子的最小生命周期
   *
   * @type {number}
   */
  get minimumParticleLifetime() {
    return this._minimumParticleLifetime;
  }

  set minimumParticleLifetime(value) {
    this._minimumParticleLifetime = value;
  }

  /**
   * 粒子的最大生命周期
   *
   * @type {number}
   */
  get maximumParticleLifetime() {
    return this._maximumParticleLifetime;
  }

  set maximumParticleLifetime(value) {
    this._maximumParticleLifetime = value;
    this._particlePoolNeedsUpdate = true;
  }

  /**
   * 每秒新增的粒子数
   *
   * @type {number}
   */
  get emissionRate() {
    return this._emissionRate;
  }

  set emissionRate(value) {
    this._emissionRate = value;
    this._particlePoolNeedsUpdate = true;
  }

  // 设置粒子贴图
  set map(value) {
    this.textureLoader.load(value, texture => {
      texture.generateMipmaps = true;
      texture.flipY = false;
      this.material.uniforms.map.value = texture;
    });
  }

  set lifetime(val) {
    this.maximumParticleLifetime = val;
  }

  set maxCount(val) {
    this._maxCount = val;
    this._recreateInstancedMesh(this.geometry, this.material, val);
  }

  /**
   * 初始化粒子，自定义的父类 XXXParticleEmitter 应该实现该方法
   *
   * @private
   * @param {Particle} particle - 要初始化的粒子
   */
  initParticle(particle) {
    throw new Error('子类未实现该方法');
  }

  /**
   * 更新粒子，{@link ParticleSystem} 会调用该方法
   *
   * @private
   * @param {number} dt
   */
  update(dt) {
    // console.log(dt);
    if (!this._instancedMesh) {
      this._instancedMesh = this._recreateInstancedMesh(
        this.geometry ?? spriteGeometry,
        this.material,
        this._maxCount
      );
      this.add(this._instancedMesh);
    }

    if (this._particlePoolNeedsUpdate) {
      updateParticlePool(this);
      this._particlePoolNeedsUpdate = false;
    }

    const particles = this._particles;
    let particlesLength = particles.length;
    for (let i = 0; i < particlesLength; i++) {
      const particle = particles[i];
      // 回收生命周期结束得粒子
      const isParticleAlive = particle._update(dt, this.particleUpdateCallback);
      if (!isParticleAlive) {
        addParticleToPool(this, particle);
        particles[i] = particles[particlesLength - 1];
        --i;
        --particlesLength;
      }
    }
    particles.length = particlesLength;

    let numToAdd = calculateNumberToAdd(this, dt);
    if (this._maxCount < this._particles.length + numToAdd) {
      numToAdd = this._maxCount - this._particles.length;
    }
    for (let i = 0; i < numToAdd; i++) {
      const particle = getOrCreateParticle(this);
      this.initParticle(particle);

      addNewParticle(this, particle);
    }

    // todo, 如果场景存在已经达到最大粒子数，则停止发射，直到粒子回收，才继续发射
    // if (particles.length > this._maxCount) {
    //   const oldInstancedMesh = this._instancedMesh;
    //   const maxCount = particles.length * 2; // 如果超出最大个数，则最大个数翻倍

    //   this._instancedMesh = this._recreateInstancedMesh(
    //     oldInstancedMesh.geometry,
    //     oldInstancedMesh.material,
    //     maxCount
    //   );

    //   this._instancedMesh.instanceColor.array.set(oldInstancedMesh.instanceColor.array);

    //   this._instancedMesh.position.copy(oldInstancedMesh.position);
    //   this._instancedMesh.quaternion.copy(oldInstancedMesh.quaternion);
    //   this._instancedMesh.scale.copy(oldInstancedMesh.scale);

    //   this.remove(oldInstancedMesh);
    //   this.add(this._instancedMesh);
    //   oldInstancedMesh.dispose();
    // }
    // this._instancedMesh.count = particles.length;

    updateInstanceAttributes(this);

    this._currentTime += dt;

    if (this.lifetime !== Number.MAX_VALUE && this._currentTime > this.lifetime) {
      if (this.loop) {
        this._currentTime %= this.lifetime;
      } else {
        this._isCompleted = true;
        this.dispatchEvent({ type: 'completed', target: this });
      }
    }
  }

  /**
   * @param geometry
   * @param material
   * @param maxCount
   * @private
   */
  _recreateInstancedMesh(geometry, material, maxCount) {
    this._maxCount = maxCount;

    const instancedMesh = new InstancedMesh(geometry ?? spriteGeometry, material, this._maxCount);
    instancedMesh.instanceColor = new InstancedBufferAttribute(
      new Float32Array(instancedMesh.instanceMatrix.count * 3),
      3
    );

    // eslint-disable-next-line no-restricted-syntax
    for (const propertyName in this.customParticleProperties) {
      // eslint-disable-next-line no-prototype-builtins
      if (this.customParticleProperties.hasOwnProperty(propertyName)) {
        const propertyInfo = this.customParticleProperties[propertyName];
        instancedMesh.geometry.setAttribute(
          propertyName,
          new InstancedBufferAttribute(
            new Float32Array(instancedMesh.instanceMatrix.count * propertyInfo.itemSize),
            propertyInfo.itemSize
          )
        );

        const customAttribute = geometry.getAttribute(propertyName);
        if (customAttribute) {
          instancedMesh.geometry.getAttribute(propertyName).array.set(customAttribute.array);
        }
      }
    }

    instancedMesh.frustumCulled = false;
    return instancedMesh;
  }
}

const scratchTransform = new Matrix4();
