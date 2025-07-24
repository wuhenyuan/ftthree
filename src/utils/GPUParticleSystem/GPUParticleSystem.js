/* eslint-disable import/no-named-as-default */
/* eslint-disable import/no-named-as-default-member */
/* eslint-disable no-multi-assign */
/* eslint-disable import/extensions */
import { HalfFloatType, Mesh, MeshBasicMaterial, PlaneGeometry, Vector2 } from 'three';
import { GPUComputationRenderer } from 'three/examples/jsm/Addons.js';
import { TextureUniformName, TextureName } from './constants/textures';
import spawnFragmentShader from './shaders/spawn-fragment.js';
import velocityFragmentShader from './shaders/velocity-fragment.js';
import positionFragmentShader from './shaders/position-fragment.js';
import { EmitterStore } from './EmitterStore';

// eslint-disable-next-line import/prefer-default-export
export class GPUParticleSystem {
  emitterStore = new EmitterStore();

  textureSize = 1;

  force2PowerTextureSize = false;

  dataTextures = {
    [TextureName.POSITION]: null,
    [TextureName.VELOCITY]: null,
    [TextureName.SPAWN]: null
  };

  dataTextureVariables = {
    [TextureName.POSITION]: null,
    [TextureName.VELOCITY]: null,
    [TextureName.SPAWN]: null
  };

  bufferAttributes = {
    positions: null,
    uvs: null
  };

  // Uniforms common to all compute shaders
  commonUniforms = {
    // uTime consists of vec2( deltaTime, runTime )
    uTime: { value: new Vector2() },
    uEmitterIndexRange: this.emitterStore.uniformsSpawn.uEmitterIndexRange
  };

  debugPlanes = {
    [TextureName.POSITION]: null,
    [TextureName.VELOCITY]: null,
    [TextureName.SPAWN]: null
  };

  constructor(webGlRenderer) {
    this.webGLRenderer = webGlRenderer;
  }

  initialise() {
    this.gpuCompute = new GPUComputationRenderer(
      this.textureSize,
      this.textureSize,
      this.webGLRenderer
    );

    if (this.webGLRenderer.capabilities.isWebGL2 === false) {
      this.gpuCompute.setDataType(HalfFloatType);
    }

    this.createDataTextures();
    this.createDataTextureVariables();
    this.setVariableDependencies();
    this.setDataTextureUniforms();
    this.setDataTextureDefines();
    this.gpuCompute.init();
  }

  /**
   * Create the data textures for the compute shaders.
   */
  createDataTextures() {
    // 构建是三个数据纹理，分别用于存储粒子的位置、速度和生成时间
    this.dataTextures[TextureName.POSITION] = this.gpuCompute.createTexture();
    this.dataTextures[TextureName.VELOCITY] = this.gpuCompute.createTexture();
    this.dataTextures[TextureName.SPAWN] = this.gpuCompute.createTexture();

    const tPosition = this.dataTextures[TextureName.POSITION].image.data;
    const tVelocity = this.dataTextures[TextureName.VELOCITY].image.data;
    const tSpawn = this.dataTextures[TextureName.SPAWN].image.data;

    // 遍历填充粒子
    for (let i = 0; i < tPosition.length; i += 4) {
      const particleIndex = i / 4;

      // 获取到相应的粒子发射器
      const applicableEmitter = this.emitterStore.store.find(emitter => {
        const start = emitter.uniforms.uEmitterIndexRange.value.x;
        const end = emitter.uniforms.uEmitterIndexRange.value.y;

        return particleIndex >= start && particleIndex <= end;
      });

      tPosition[i + 0] = 0;
      tPosition[i + 1] = 0;
      tPosition[i + 2] = 0;
      tPosition[i + 3] = 0;

      tVelocity[i + 0] = 0;
      tVelocity[i + 1] = 0;
      tVelocity[i + 2] = 0;
      tVelocity[i + 3] = 0;

      tSpawn[i + 0] = 0;
      tSpawn[i + 1] = applicableEmitter ? applicableEmitter.maxAge : 1;
      tSpawn[i + 2] = 0;
      tSpawn[i + 3] = particleIndex; // 粒子的索引
    }
  }

  /**
   * Create the data texture variables for the compute shaders.
   */
  createDataTextureVariables() {
    this.dataTextureVariables[TextureName.SPAWN] = this.gpuCompute.addVariable(
      TextureUniformName[TextureName.SPAWN],
      spawnFragmentShader,
      this.dataTextures[TextureName.SPAWN]
    );

    this.dataTextureVariables[TextureName.VELOCITY] = this.gpuCompute.addVariable(
      TextureUniformName[TextureName.VELOCITY],
      velocityFragmentShader,
      this.dataTextures[TextureName.VELOCITY]
    );

    this.dataTextureVariables[TextureName.POSITION] = this.gpuCompute.addVariable(
      TextureUniformName[TextureName.POSITION],
      positionFragmentShader,
      this.dataTextures[TextureName.POSITION]
    );
  }

  /**
   * Set the dependencies for the compute shaders.
   */
  setVariableDependencies() {
    const position = this.dataTextureVariables[TextureName.POSITION];
    const velocity = this.dataTextureVariables[TextureName.VELOCITY];
    const spawn = this.dataTextureVariables[TextureName.SPAWN];

    this.gpuCompute.setVariableDependencies(
      spawn,
      [spawn] // spawn 着色器只依赖于自身
    );

    this.gpuCompute.setVariableDependencies(velocity, [position, velocity, spawn]);

    this.gpuCompute.setVariableDependencies(position, [position, velocity, spawn]);
  }

  /**
   * 从emitter中传递过来uniform数据到相应的片段着色器
   */
  setDataTextureUniforms() {
    const spawnUniforms = this.dataTextureVariables[TextureName.SPAWN]?.material.uniforms;
    const velocityUniforms = this.dataTextureVariables[TextureName.VELOCITY]?.material.uniforms;
    const positionUniforms = this.dataTextureVariables[TextureName.POSITION]?.material.uniforms;

    Object.keys(this.emitterStore.uniformsSpawn).forEach(key => {
      const uniform = this.emitterStore.uniformsSpawn[key];
      spawnUniforms[key] = uniform;
    });

    Object.keys(this.emitterStore.uniformsVelocity).forEach(key => {
      const uniform = this.emitterStore.uniformsVelocity[key];
      velocityUniforms[key] = uniform;
    });

    Object.keys(this.emitterStore.uniformsPosition).forEach(key => {
      const uniform = this.emitterStore.uniformsPosition[key];
      positionUniforms[key] = uniform;
    });

    // Assign all common uniforms.
    // The values for these common uniforms are shared across _all_
    // shaders, so a change to a component (x,y,z, etc.) of one of them
    // will change the value for all.
    // This is desirable as it saves assignment operations.
    Object.entries(this.commonUniforms).forEach(([uniformName, unifomValue]) => {
      positionUniforms[uniformName] =
        velocityUniforms[uniformName] =
        spawnUniforms[uniformName] =
          unifomValue;
    });

    // console.log('spawn uniforms:', spawnUniforms);
    // console.log('velocity uniforms:', velocityUniforms);
    // console.log('position uniforms:', positionUniforms);
  }

  // 注入常量
  setDataTextureDefines() {
    const spawnMaterial = this.dataTextureVariables[TextureName.SPAWN];
    const velocityMaterial = this.dataTextureVariables[TextureName.VELOCITY];
    const positionMaterial = this.dataTextureVariables[TextureName.POSITION];

    spawnMaterial.defines = spawnMaterial.defines || {};
    velocityMaterial.defines = velocityMaterial.defines || {};
    positionMaterial.defines = positionMaterial.defines || {};

    velocityMaterial.defines = {
      ...velocityMaterial.defines,
      ...this.emitterStore.defines[TextureName.VELOCITY]
    };
    console.log('positionMaterial', positionMaterial);
  }

  get particleCount() {
    return this.textureSize * this.textureSize;
  }

  get tPositionTexture() {
    return this.gpuCompute.getCurrentRenderTarget(this.dataTextureVariables[TextureName.POSITION])
      .texture;
  }

  get tVelocityTexture() {
    return this.gpuCompute.getCurrentRenderTarget(this.dataTextureVariables[TextureName.VELOCITY])
      .texture;
  }

  get tSpawnTexture() {
    return this.gpuCompute.getCurrentRenderTarget(this.dataTextureVariables[TextureName.SPAWN])
      .texture;
  }

  setTextureSize(size) {
    let s = size;

    // 转化为2的幂
    if (this.force2PowerTextureSize) {
      // eslint-disable-next-line no-restricted-properties
      s = Math.pow(2, Math.ceil(Math.log(s) / Math.log(2)));
    }

    this.textureSize = s;
    this.initialise();
  }

  setPositionBufferAttribute() {
    if (
      this.bufferAttributes.position instanceof Float32Array &&
      this.particleCount * 3 === this.bufferAttributes.position.length
    ) {
      return;
    }

    this.bufferAttributes.position = new Float32Array(this.particleCount * 3);
  }

  setUVBufferAttribute() {
    if (
      this.bufferAttributes.uvs instanceof Float32Array &&
      this.particleCount * 2 === this.bufferAttributes.uvs.length
    ) {
      return;
    }

    const count = this.particleCount;
    const { textureSize } = this;
    const uvs = new Float32Array(count * 2);

    for (let i = 0; i < count; ++i) {
      const x = (i % textureSize) / textureSize;
      const y = ~~(i / textureSize) / textureSize;
      const i2 = i * 2;

      uvs[i2 + 0] = x;
      uvs[i2 + 1] = y;
    }

    this.bufferAttributes.uvs = uvs;
  }

  // getPositionDistributionUniforms(): Record<string, IUniform> {
  // const hasPositionDistribution = this.emitters.some( d => {
  //     return d.positionInitial.distribution instanceof Distribution;
  // } );

  // if( !hasPositionDistribution ) {
  //     return {};
  // }

  // const uDistributionMin = [];
  // const uDistributionMax = [];
  // const uDistributionType = [];

  // this.emitters.forEach( d => {
  //     let distribution = d.positionInitial.distribution;

  //     if( !distribution ) {
  //         distribution = new Distribution<Vector3>( d.positionInitial.origin, d.positionInitial.origin );
  //     }

  //     uDistributionMin.push( distribution.min );
  //     uDistributionMax.push( distribution.max );
  //     uDistributionType.push( distribution.type );
  // } );

  // return {
  //     uDistributionMin: { value: uDistributionMin },
  //     uDistributionMax: { value: uDistributionMax },
  //     uDistributionType: { value: uDistributionType },
  // };
  // }

  // getVelocityDistributionUniforms(): Record<string, IUniform> {
  //     const hasVelocityDistribution = this.emitters.some( d => {
  //         return d.velocityInitial.distribution instanceof Distribution;
  //     } );

  //     if( !hasVelocityDistribution ) {
  //         return {};
  //     }

  //     const uDistributionMin = [];
  //     const uDistributionMax = [];
  //     const uDistributionType = [];

  //     this.emitters.forEach( d => {
  //         let distribution = d.velocityInitial.distribution;

  //         if( !distribution ) {
  //             distribution = new Distribution<Vector3>( d.velocityInitial.origin, d.velocityInitial.origin );
  //         }

  //         uDistributionMin.push( distribution.min );
  //         uDistributionMax.push( distribution.max );
  //         uDistributionType.push( distribution.type );
  //     } );

  //     return {
  //         uDistributionMin: { value: uDistributionMin },
  //         uDistributionMax: { value: uDistributionMax },
  //         uDistributionType: { value: uDistributionType },
  //     };
  // }

  // assignEmitterUniforms(): void {
  //      // Assign texture-specific uniforms, using the emitter's `uniforms` getter
  //     // as the source. This is a bit messy at the moment, so optimise this
  //     // in the future...
  //     this.emitters.forEach( emitter => {
  //         Object.entries( emitter.uniforms ).forEach( ( [ key, emitterUniforms ] ) => {
  //             const textureName = key as TextureName;
  //             const variable = this.dataTextureVariables[ textureName ] as Variable;
  //             const textureMaterialUniforms = variable.material.uniforms;

  //             Object.entries( emitterUniforms ).forEach( ( [ uniformName, uniformValue ] ) => {
  //                 let value = uniformValue;

  //                 // if( value instanceof Distribution ) {
  //                 //     value = value.getValue();
  //                 // }
  //                 if( typeof value === 'function' ) {
  //                     value = value();
  //                 }

  //                 textureMaterialUniforms[ uniformName ] = textureMaterialUniforms[ uniformName ] || { value: [] };
  //                 textureMaterialUniforms[ uniformName ].value.push( value );
  //             } );
  //         } );
  //     } );

  //     this.dataTextureVariables[ TextureName.POSITION ].material.uniforms = {
  //         ...this.dataTextureVariables[ TextureName.POSITION ]?.material.uniforms,
  //         ...this.getPositionDistributionUniforms(),
  //     };

  //     this.dataTextureVariables[ TextureName.VELOCITY ].material.uniforms = {
  //         ...this.dataTextureVariables[ TextureName.VELOCITY ]?.material.uniforms,
  //         ...this.getVelocityDistributionUniforms(),
  //     };

  //     console.log( this.dataTextureVariables[ TextureName.POSITION ]?.material.uniforms );

  // }

  // OPTIMISE
  // This needs changing. Drastically.
  // At the moment, each emitter added causes a complete
  // recalculation of all data textures :\
  addEmitter(emitter) {
    this.emitterStore.add(emitter);

    // Set texture size which will trigger a re-creation
    // of the GPUComputionRenderer and its associated
    // data textures
    this.setTextureSize(this.emitterStore.requiredTextureSize);

    // Re-create the position and UV buffer attributes
    // this.setPositionBufferAttribute();
    // this.setUVBufferAttribute();

    // this.assignEmitterUniforms();

    // Set number of emitter #define statements so each compute shader
    // knows how many emitters it's working with.
    this.gpuCompute.variables.forEach(v => {
      // eslint-disable-next-line no-param-reassign
      v.material.defines.EMITTER_COUNT = this.emitterStore.store.length;
    });
  }

  addDebugPlanesToScene(scene, size) {
    let positionX = size;

    const hasDebugPlanes = Object.values(this.debugPlanes).every(d => d instanceof Mesh);

    if (hasDebugPlanes) {
      return;
    }

    Object.keys(this.debugPlanes).forEach(k => {
      const key = k;
      const debugPlane = new Mesh(
        new PlaneGeometry(size, size),
        new MeshBasicMaterial({
          color: 0x999999
        })
      );

      debugPlane.position.x = positionX;
      scene.add(debugPlane);

      this.debugPlanes[key] = debugPlane;
      positionX -= size;
    });
  }

  removeDebugPlanes(scene) {
    const hasDebugPlanes = Object.values(this.debugPlanes).every(d => d instanceof Mesh);

    if (!hasDebugPlanes) {
      return;
    }

    Object.keys(this.debugPlanes).forEach(k => {
      const key = k;

      scene.remove(this.debugPlanes[key]);
      this.debugPlanes[key] = null;
    });
  }

  update(deltaTime, runTime) {
    // Update uTime uniform (common to all compute passes)
    this.commonUniforms.uTime.value.set(deltaTime, runTime);

    // Update all emitters
    this.emitterStore.update(deltaTime, runTime);

    // Compute all textures
    this.gpuCompute.compute();

    // Update the debug planes since the GPUComputationRenderer ping-pongs textures
    // so gotta reassign after each `compute` call.
    Object.entries(this.debugPlanes).forEach(([k, value]) => {
      const key = k;

      if (value === null) {
        return;
      }

      const variable = this.dataTextureVariables[key];
      // eslint-disable-next-line no-param-reassign
      value.material.map = this.gpuCompute.getCurrentRenderTarget(variable).texture;
    });
  }
}
