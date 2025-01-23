// eslint-disable-next-line max-classes-per-file
import {
  BufferGeometry,
  Float32BufferAttribute,
  Matrix4,
  InstancedBufferAttribute,
  InstancedMesh,
  ShaderMaterial,
  TextureLoader,
  Vector3,
  FrontSide,
  AdditiveBlending
} from 'three';
import Particle from '../../point/Particle';
import BaseNode from '../BaseNode';
// import pointPng from '../../src/assets/texture/point.png';
import pointPng from '../../../assets/texture/particle/point.png';

const getSpriteGeometry = () => {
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
  return spriteGeometry;
};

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
  // particle.life =
  //   emitter.minimumParticleLifetime +
  //   Math.random() * (emitter.maximumParticleLifetime - emitter.minimumParticleLifetime);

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
    // side: DoubleSide,
    side: FrontSide,
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false
    // depthWrite: true,
    // depthMask: true
  });

  return material;
};

class OffsetProperty {
  constructor(val, offset, prop = 'value') {
    this.val = val;
    this.prop = prop;
    this.offset = offset;
  }

  get value() {
    if (this.offset === 0) return this.val;
    // let num = Math.abs(this.offset);
    // const num = Math.floor(Math.random() * (2 * this.offset + 1)) - this.offset;
    const range = this.offset;
    const randomValue = Math.random() * (range * 2) - range;
    return this.val + randomValue;
  }

  set value(obj) {
    this.val = obj[this.prop];
    this.offset = obj.offset;
  }

  get accurateValue() {
    return this.val;
  }

  get valueObj() {
    return {
      value: this.val,
      offset: this.offset
    };
  }
}

class OffsetVector3 {
  constructor(offsetX, offsetY, offsetZ) {
    this._x = offsetX;
    this._y = offsetY;
    this._z = offsetZ;
  }

  get value() {
    const { x, y, z } = this;
    return { x, y, z };
  }

  /**
   * @param {x: {value, offset}}} - val 值格式适配OffsetProperty的值
   */
  set value(val) {
    this.x = val.x;
    this.y = val.y;
    this.z = val.z;
  }

  get x() {
    return this._x.value;
  }

  set x(val) {
    this._x.value = val;
  }

  get y() {
    return this._y.value;
  }

  set y(val) {
    this._y.value = val;
  }

  get z() {
    return this._z.value;
  }

  set z(val) {
    this._z.value = val;
  }
}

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
   */
  constructor(...args) {
    super(...args);
    this.geometry = getSpriteGeometry();
    this.material = getDefaultMaterial();
    this.loop = true;
    this._emissionRate = 5;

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
    // 基本配置
    this.map = pointPng;
    this._maxCount = 200;
    // this.lifetime = 100;
    this._lifetime = new OffsetProperty(1, 0);
    // this._minimumParticleLifetime = this.lifetime + this.lifeTimeOffset;
    // this._maximumParticleLifetime = this.lifetime - this.lifeTimeOffset;
    // 初始样式
    this._width = new OffsetProperty(1, 0);
    this._height = new OffsetProperty(1, 0);
    this._color = null;
    this._rotate = new OffsetProperty(0, 0);
    this._opacity = new OffsetProperty(0, 0);
    // 结束样式
    this._endHeight = new OffsetProperty(1, 0);
    this._endWidth = new OffsetProperty(1, 0);
    this._endColor = null;
    this._endRotate = new OffsetProperty(0, 0);
    this._endOpacity = new OffsetProperty(1, 0);

    this._rotate = new OffsetProperty(0, 0);
    this._rate = 20;
    // this.areaType = 'spherical';
    this._areaBox = new OffsetVector3(
      new OffsetProperty(10, 0),
      new OffsetProperty(10, 0),
      new OffsetProperty(10, 0)
    );
    this._velocitySpeed = new OffsetProperty(0, 0);
    this._velocityDir = new OffsetVector3(
      new OffsetProperty(-1, 0),
      new OffsetProperty(0, 0),
      new OffsetProperty(0, 0)
    );

    this._accelerationSpeed = new OffsetProperty(0, 0);
    this._accelerationDir = new OffsetVector3(
      new OffsetProperty(0, 0),
      new OffsetProperty(0, 0),
      new OffsetProperty(0, 0)
    );

    this._centripetalAcceleration = new OffsetProperty(0, 0);
    this.centripetalAccelerationPosition = new Vector3(0, 0, 0);

    this.centripetalAccelerationShow = false;

    // this.start = null;
    // this.end = null;
    // this._area = null;
    // this._iniVelocity = null;
    /** 加速度 */
    // this._constantAcceleration = null;
    // test
    // setInterval(() => {
    //   console.log(this._currentTime);
    //   console.log(this._particles.length);
    // }, 1000);
  }

  set visible(val) {
    this._visible = val;
    if (this._instancedMesh) {
      this._instancedMesh.visible = val;
    }
  }

  get visible() {
    return this._visible;
  }

  // 设置粒子贴图
  set map(value) {
    if (this._map === value) return;
    this._map = value;
    let map = value;
    if (!value) {
      map = pointPng;
    }
    this.textureLoader.load(map, texture => {
      texture.generateMipmaps = true;
      texture.flipY = false;
      this.material.uniforms.map.value = texture;
    });
  }

  set maxCount(val) {
    if (this._maxCount === val) return;
    this._maxCount = val;
    if (!this._instancedMesh) return;
    this.reInit();
    const instanceMesh = this._recreateInstancedMesh(this.geometry, this.material, val);
    this.updateInstanceMesh(instanceMesh);
  }

  reInit() {
    // eslint-disable-next-line no-restricted-syntax
    for (const particle of this._particles) {
      addParticleToPool(this, particle);
    }
    this._particles.length = 0;
  }

  updateInstanceMesh(instancedMesh) {
    const oldInstancedMesh = this._instancedMesh;

    this._instancedMesh = instancedMesh;

    this._instancedMesh.instanceColor.array.set(
      oldInstancedMesh.instanceColor.array.slice(0, this._instancedMesh.instanceColor.array.length)
    );

    this._instancedMesh.position.copy(oldInstancedMesh.position);
    this._instancedMesh.quaternion.copy(oldInstancedMesh.quaternion);
    this._instancedMesh.scale.copy(oldInstancedMesh.scale);

    this.remove(oldInstancedMesh);
    this.add(this._instancedMesh);
    oldInstancedMesh.dispose();
  }

  get maxCount() {
    return this._maxCount;
  }

  set lifetime(val) {
    // this.maximumParticleLifetime = val;
    if (this._lifetime.accurateValue !== val.value) {
      this.reInit();
    }
    this._lifetime.value = val;
  }

  /** 生命周期 */
  get lifetime() {
    return this._lifetime.value;
  }

  /** ------- 初始样式 ------------*/

  set width(val) {
    this._width.value = val;
  }

  get width() {
    return this._width.value;
  }

  set height(val) {
    this._height.value = val;
  }

  get height() {
    return this._height.value;
  }

  set color(val) {
    this._color = val;
  }

  get color() {
    return this._color;
  }

  // 粒子绕z轴旋转
  set rotate(val) {
    this._rotate.value = val;
  }

  get rotate() {
    return this._rotate.value;
  }

  set opacity(val) {
    this._opacity.value = val;
  }

  get opacity() {
    return this._opacity.value;
  }

  /** ------- 结束样式 ------------*/

  set endWidth(val) {
    this._endWidth.value = val;
  }

  get endWidth() {
    return this._endWidth.value;
  }

  set endHeight(val) {
    this._endHeight.value = val;
  }

  get endHeight() {
    return this._endHeight.value;
  }

  set endColor(val) {
    this._endColor = val;
  }

  get endColor() {
    return this._endColor;
  }

  // 粒子绕z轴旋转
  set endRotate(val) {
    this._endRotate.value = val;
  }

  get endRotate() {
    return this._endRotate.value;
  }

  set endOpacity(val) {
    this._endOpacity.value = val;
  }

  get endOpacity() {
    return this._endOpacity.value;
  }

  /** ------- 动画配置 ------------*/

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

  set rate(val) {
    this.emissionRate = val;
  }

  get rate() {
    return this.emissionRate;
  }

  set velocity(val) {
    // this._velocity.value = val;
    this.velocitySpeed = val.value;
    this.velocityDir = val.direction;
  }

  get velocity() {
    return {
      value: this._velocitySpeed?.valueObj,
      direction: {
        x: this._velocityDir?._x?.valueObj,
        y: this._velocityDir?._y?.valueObj,
        z: this._velocityDir?._z?.valueObj
      }
    };
  }

  set velocitySpeed(val) {
    if (this._velocitySpeed.accurateValue !== val.value) {
      this.reInit();
    }
    this._velocitySpeed.value = val;
  }

  get velocitySpeed() {
    return this._velocitySpeed.value;
  }

  set velocityDir(val) {
    this._velocityDir.value = val;
  }

  get velocityDir() {
    return this._velocityDir.value;
  }

  set area(val) {
    this._areaType = val.shape;
    this.areaBox = val;
    this._areaRotate = val.rotate;
  }

  get area() {
    return {
      shape: this._areaType,
      rotate: this._areaRotate,
      x: this._areaBox?._x?.valueObj,
      y: this._areaBox?._y?.valueObj,
      z: this._areaBox?._z?.valueObj
    };
  }

  set areaType(val) {
    this._areaType = val;
  }

  get areaType() {
    return this._areaType;
  }

  set areaBox(val) {
    this._areaBox.value = val;
  }

  get areaBox() {
    return this._areaBox.value;
  }

  set areaRotate(val) {
    this._areaRotate = val;
  }

  get areaRotate() {
    return this._areaRotate;
  }

  /**
   * @typedef {Object} OffsetObject
   * @property {number} value - 值
   * @property {number} offset - 浮动
   */

  /**
   * @typedef {Object} OffsetVector3
   * @property {OffsetObject} x
   * @property {OffsetObject} y
   * @property {OffsetObject} z
   */

  /**
   * @typedef {Object} Acceleration
   * @property {OffsetObject} value
   * @property {OffsetVector3} direction
   * @property {boolean} show
   */

  /**
   *  @param {Acceleration} obj
   */
  set acceleration(obj) {
    this.accelerationSpeed = obj.value;
    this.accelerationDir = obj.direction;
    this.accelerationShow = obj.show;
  }

  get acceleration() {
    return {
      value: this._accelerationSpeed?.valueObj,
      direction: {
        x: this._accelerationDir?._x?.valueObj,
        y: this._accelerationDir?._y?.valueObj,
        z: this._accelerationDir?._z?.valueObj
      },
      show: this._accelerationSpeed
    };
  }

  set accelerationSpeed(val) {
    if (this._accelerationSpeed.accurateValue !== val.value) {
      this.reInit();
    }
    this._accelerationSpeed.value = val;
  }

  get accelerationSpeed() {
    return this._accelerationSpeed.value;
  }

  set accelerationDir(val) {
    this._accelerationDir.value = val;
  }

  get accelerationDir() {
    return this._accelerationDir.value;
  }

  set accelerationShow(val) {
    this._accelerationShow = val;
  }

  get accelerationShow() {
    return this._accelerationShow;
  }

  set centripetalAcceleration(val) {
    this._centripetalAcceleration.value = val;
  }

  get centripetalAcceleration() {
    return this._centripetalAcceleration.value;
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
        this.geometry,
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
    this._instancedMesh.count = particles.length;

    updateInstanceAttributes(this);

    this._currentTime += dt;

    if (this._lifetime !== Number.MAX_VALUE && this._currentTime > this._lifetime) {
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
   * @private
   */
  _recreateInstancedMesh(geometry, material) {
    const instanceGeom = geometry;

    const instancedMesh = new InstancedMesh(instanceGeom, material, this._maxCount);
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

        const customAttribute = instanceGeom.getAttribute(propertyName);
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
