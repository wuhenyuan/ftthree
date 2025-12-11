/* eslint-disable import/prefer-default-export */
/* eslint-disable no-use-before-define */
import * as THREE from 'three';
import { computeObjectBoundingSphere } from './computeObjectBoundingSphere';
import { hemiOctaGridToDir, octaGridToDir } from './octahedronUtils';
import { atlasClearFragmentShader, atlasClearVertexShader, atlasFragmentShader, atlasVertexShader } from './shaderChunks';

const sharedCamera = new THREE.OrthographicCamera(); 
const sharedSphere = new THREE.Sphere();
const sharedScissor = new THREE.Vector4();
const sharedViewport = new THREE.Vector4();
const sharedCoords = new THREE.Vector2();
const sharedClearColor = new THREE.Color();

const MATERIAL_STORE_KEY = 'octahedral_originalMaterial';
const ATLAS_TARGET_COUNT = 3;

/**
 * 创建烘焙八面体贴图图集
 * @param {Object} params
 * @param {THREE.WebGLRenderer} params.renderer 渲染器
 */
export function createTextureAtlas(params) {
  const { renderer, target, useHemiOctahedron } = params;

  if (!renderer) {
    throw new Error('createTextureAtlas: renderer is required.');
  }
  if (!target) {
    throw new Error('createTextureAtlas: target is required.');
  }

  const atlasSize = params.textureSize ?? 2048;
  const spritesPerSide = params.spritesPerSide ?? 16;
  const spriteSize = atlasSize / spritesPerSide;
  const cameraFactor = params.cameraFactor ?? 1;

  const boundingSphere = computeObjectBoundingSphere(target, sharedSphere, true);
  updateCamera(boundingSphere, cameraFactor);

  const { renderTarget, textures, oldState } = setupRenderer(renderer, atlasSize);
  overrideTargetMaterial(target);

  let caughtError;

  try {
    for (let row = 0; row < spritesPerSide; row += 1) {
      for (let col = 0; col < spritesPerSide; col += 1) {
        renderSprite({
          row,
          col,
          spritesPerSide,
          spriteSize,
          useHemiOctahedron,
          renderer,
          target,
          boundingSphere,
          cameraFactor,
        });
      }
    }
  } catch (error) {
    caughtError = error;
  } finally {
    restoreTargetMaterial(target);
    restoreRenderer(renderer, oldState);
  }

  if (caughtError) {
    throw caughtError;
  }

  return {
    renderTarget,
    albedo: textures[0],
    normalDepth: textures[1],
    orm: textures[2],
  };
}

/**
 * 渲染单个精灵
 */
function renderSprite(params) {
  const { row, col, spritesPerSide, spriteSize, useHemiOctahedron, renderer, target, boundingSphere, cameraFactor } = params;

  const denom = Math.max(1, spritesPerSide - 1);
  sharedCoords.set(col / denom, row / denom);

  const direction = useHemiOctahedron
    ? hemiOctaGridToDir(sharedCoords)
    : octaGridToDir(sharedCoords);

  sharedCamera.position.copy(direction).setLength(boundingSphere.radius * cameraFactor).add(boundingSphere.center);
  sharedCamera.lookAt(boundingSphere.center);
  sharedCamera.updateMatrixWorld(true);

  const xOffset = col * spriteSize;
  const yOffset = row * spriteSize;

  renderer.setViewport(xOffset, yOffset, spriteSize, spriteSize);
  renderer.setScissor(xOffset, yOffset, spriteSize, spriteSize);
  renderer.render(target, sharedCamera);
}

/**
 * 更新相机参数
 */
function updateCamera(boundingSphere, cameraFactor) {
  sharedCamera.left = -boundingSphere.radius;
  sharedCamera.right = boundingSphere.radius;
  sharedCamera.top = boundingSphere.radius;
  sharedCamera.bottom = -boundingSphere.radius;
  sharedCamera.zoom = cameraFactor;
  sharedCamera.near = 0.001;
  sharedCamera.far = boundingSphere.radius * 2 + 0.001;
  sharedCamera.updateProjectionMatrix();
  sharedCamera.position.copy(boundingSphere.center);
}

/**
 * 设置渲染器状态
 */
function setupRenderer(renderer, atlasSize) {
  const oldState = {
    renderTarget: renderer.getRenderTarget(),
    scissorTest: renderer.getScissorTest(),
    clearAlpha: renderer.getClearAlpha(),
    clearColor: renderer.getClearColor(sharedClearColor).clone(),
    pixelRatio: renderer.getPixelRatio(),
    scissor: sharedScissor.clone(),
    viewport: sharedViewport.clone(),
    toneMapping: renderer.toneMapping,
    toneMappingExposure: renderer.toneMappingExposure,
    outputColorSpace: renderer.outputColorSpace
  };

  renderer.getScissor(sharedScissor);
  renderer.getViewport(sharedViewport);

  const renderTarget = createAtlasRenderTarget(atlasSize);
  const textures = getRenderTargetTextures(renderTarget);

  if (textures.length < ATLAS_TARGET_COUNT) {
    throw new Error('createTextureAtlas: multiple render targets are not supported by this three.js build.');
  }

  const albedoIndex = 0;
  const normalDepthIndex = 1;
  const ormIndex = 2;

  textures[albedoIndex].minFilter = THREE.LinearMipmapLinearFilter;
  textures[albedoIndex].magFilter = THREE.LinearFilter;
  textures[albedoIndex].type = THREE.UnsignedByteType;
  textures[albedoIndex].colorSpace = THREE.LinearSRGBColorSpace;

  textures[normalDepthIndex].minFilter = THREE.NearestMipMapNearestFilter;
  textures[normalDepthIndex].magFilter = THREE.NearestFilter;
  textures[normalDepthIndex].type = THREE.UnsignedByteType;
  textures[normalDepthIndex].colorSpace = THREE.LinearSRGBColorSpace;

  textures[ormIndex].minFilter = THREE.LinearMipmapLinearFilter;
  textures[ormIndex].magFilter = THREE.LinearFilter;
  textures[ormIndex].type = THREE.UnsignedByteType;
  textures[ormIndex].colorSpace = THREE.LinearSRGBColorSpace;

  renderer.setRenderTarget(renderTarget);
  renderer.setScissorTest(true);
  renderer.setPixelRatio(1);
  renderer.setClearAlpha(0);
  renderer.setClearColor(0x000000, 0);
  // 烘焙时保持与运行时一致的设置，但输出到 Linear RenderTarget
  // 注意：RenderTarget 不会应用 toneMapping，所以这里的设置主要影响 shader 的行为
  renderer.toneMapping = oldState.toneMapping;
  renderer.toneMappingExposure = oldState.toneMappingExposure;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // RenderTarget 总是 Linear

  // Fix: Clear atlas with neutral values to prevent mipmap bleeding
  clearAtlas(renderer, renderTarget);

  return { renderTarget, textures, oldState };
}

/**
 * 清除图集
 */
function clearAtlas(renderer, renderTarget) {
  const fullScreenQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({
    vertexShader: atlasClearVertexShader,
    fragmentShader: atlasClearFragmentShader,
    uniforms: {
      roughness: { value: 1.0 }, // Default background roughness
      metalness: { value: 0.0 }, // Default background metalness
    },
    depthTest: false,
    depthWrite: false,
    glslVersion: THREE.GLSL3
  }));
  fullScreenQuad.frustumCulled = false;

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // Save state
  const currentRenderTarget = renderer.getRenderTarget();
  const currentScissorTest = renderer.getScissorTest();

  renderer.setRenderTarget(renderTarget);
  renderer.setScissorTest(false); // Disable scissor to clear full target
  renderer.render(fullScreenQuad, camera);

  // Restore state
  renderer.setRenderTarget(currentRenderTarget);
  renderer.setScissorTest(currentScissorTest);
  
  fullScreenQuad.geometry.dispose();
  fullScreenQuad.material.dispose();
}

/**
 * 恢复渲染器状态
 */
function restoreRenderer(renderer, state) {
  renderer.setRenderTarget(state.renderTarget);
  renderer.setScissorTest(state.scissorTest);
  renderer.setViewport(state.viewport.x, state.viewport.y, state.viewport.z, state.viewport.w);
  renderer.setScissor(state.scissor.x, state.scissor.y, state.scissor.z, state.scissor.w);
  renderer.setPixelRatio(state.pixelRatio);
  renderer.setClearColor(state.clearColor, state.clearAlpha);
  renderer.toneMapping = state.toneMapping;
  renderer.toneMappingExposure = state.toneMappingExposure;
  renderer.outputColorSpace = state.outputColorSpace;
}

/**
 * 创建烘焙八面体贴图图集j
 */
function createAtlasRenderTarget(atlasSize) {
  const multiCtor = THREE.WebGLMultipleRenderTargets;

  if (typeof multiCtor === 'function') {
    // eslint-disable-next-line new-cap
    return new multiCtor(atlasSize, atlasSize, ATLAS_TARGET_COUNT, { generateMipmaps: true });
  }

  return new THREE.WebGLRenderTarget(atlasSize, atlasSize, { generateMipmaps: true });
}

/**
 *
 */
function getRenderTargetTextures(renderTarget) {
  const rt = renderTarget;

  if (Array.isArray(rt.textures)) {
    return rt.textures;
  }

  if (Array.isArray(rt.texture)) {
    return rt.texture;
  }

  return rt.texture ? [rt.texture] : [];
}

/**
 *
 */
function toSupportedMaterial(original) {
  if (original instanceof THREE.MeshStandardMaterial || original instanceof THREE.MeshPhongMaterial || original instanceof THREE.MeshBasicMaterial) {
    return original;
  }

  const fallback = new THREE.MeshStandardMaterial({ color: 0xffffff });
  fallback.copy(original);
  return fallback;
}

/**
 *
 */
function createMaterial(originalMaterial) {
  const material = toSupportedMaterial(originalMaterial);

  const { map } = material;
  const { alphaMap } = material;
  const { normalMap } = material;
  const { bumpMap } = material;
  const { displacementMap } = material;
  const { roughnessMap } = material;
  const { metalnessMap } = material;
  const { aoMap } = material;

  // 烘焙时的材质属性
  console.log('[Atlas Bake] Material properties:', {
    color: material.color.getHexString(),
    opacity: material.opacity,
    shininess: material.shininess,
    specular: material.specular?.getHexString(),
    emissive: material.emissive?.getHexString()
  });
  
  const uniforms = {
    diffuse: { value: material.color },
    opacity: { value: material.opacity },
    roughness: { value: material.roughness },
    metalness: { value: material.metalness },
    aoMapIntensity: { value: material.aoMapIntensity },
  };

  if (map) {
    uniforms.map = { value: map };
    uniforms.mapTransform = { value: map.matrix };
    // Debug: 输出原贴图的详细信息
    console.log('[Atlas] Source map info:', {
      colorSpace: map.colorSpace,
      encoding: map.encoding,
      isSRGB: map.colorSpace === 'srgb' || map.encoding === 3001,
      format: map.format,
      type: map.type
    });
  } else {
    console.log('[Atlas] No source map, using material.color:', material.color.getHexString());
  }

  if (alphaMap) {
    uniforms.alphaMap = { value: alphaMap };
    uniforms.alphaMapTransform = { value: alphaMap.matrix };
  }

  if (normalMap) {
    uniforms.normalMap = { value: normalMap };
    uniforms.normalMapTransform = { value: normalMap.matrix };
  }

  if (bumpMap) {
    uniforms.bumpMap = { value: bumpMap };
    uniforms.bumpMapTransform = { value: bumpMap.matrix };
    uniforms.bumpScale = { value: material.bumpScale };
  }

  if (displacementMap) {
    uniforms.displacementMap = { value: displacementMap };
    uniforms.displacementMapTransform = { value: displacementMap.matrix };
    uniforms.displacementScale = { value: material.displacementScale };
    uniforms.displacementBias = { value: material.displacementBias };
  }

  if (roughnessMap) {
    uniforms.roughnessMap = { value: roughnessMap };
    uniforms.roughnessMapTransform = { value: roughnessMap.matrix };
  }

  if (metalnessMap) {
    uniforms.metalnessMap = { value: metalnessMap };
    uniforms.metalnessMapTransform = { value: metalnessMap.matrix };
  }

  if (aoMap) {
    uniforms.aoMap = { value: aoMap };
    uniforms.aoMapTransform = { value: aoMap.matrix };
  }

  const defines = {};
  if (map || alphaMap || normalMap || bumpMap || displacementMap || roughnessMap || metalnessMap) {
    defines.USE_UV = '';
  }
  if (roughnessMap) {
    defines.USE_ROUGHNESSMAP = '';
  }
  if (metalnessMap) {
    defines.USE_METALNESSMAP = '';
  }
  if (aoMap) {
    defines.USE_UV = '';
    defines.USE_AOMAP = '';
  }

  const shaderParams = {
    uniforms,
    defines,
    vertexShader: atlasVertexShader,
    fragmentShader: atlasFragmentShader,
    glslVersion: THREE.GLSL3,
    transparent: material.transparent,
    vertexColors: material.vertexColors,
    side: material.side,
    alphaTest: material.alphaTest,
    alphaHash: material.alphaHash,
    depthWrite: material.depthWrite,
    depthTest: material.depthTest,
    blending: material.blending,
    blendSrc: material.blendSrc,
    blendDst: material.blendDst,
    blendEquation: material.blendEquation,
    premultipliedAlpha: material.premultipliedAlpha,
    alphaToCoverage: material.alphaToCoverage,
  };

  if (material.blendSrcAlpha != null) shaderParams.blendSrcAlpha = material.blendSrcAlpha;
  if (material.blendDstAlpha != null) shaderParams.blendDstAlpha = material.blendDstAlpha;
  if (material.blendEquationAlpha != null) shaderParams.blendEquationAlpha = material.blendEquationAlpha;

  const shaderMaterial = new THREE.ShaderMaterial(shaderParams);

  shaderMaterial.onBeforeCompile = (shader) => {
    if (map) {
      shader.map = true;
      shader.mapUv = 'uv';
    }
    if (alphaMap) {
      shader.alphaMap = true;
      shader.alphaMapUv = 'uv';
    }
    if (normalMap) {
      shader.normalMap = true;
      shader.normalMapUv = 'uv';
      shader.normalMapTangentSpace = material.normalMapType === THREE.TangentSpaceNormalMap;
    }
    if (bumpMap) {
      shader.bumpMap = true;
      shader.bumpMapUv = 'uv';
    }
    if (displacementMap) {
      shader.displacementMap = true;
      shader.displacementMapUv = 'uv';
    }
    if (roughnessMap) {
      shader.roughnessMap = true;
      shader.roughnessMapUv = 'uv';
    }
    if (metalnessMap) {
      shader.metalnessMap = true;
      shader.metalnessMapUv = 'uv';
    }
    if (aoMap) {
      shader.aoMap = true;
      shader.aoMapUv = 'uv';
    }
    shader.flatShading = material.flatShading;
  };

  return shaderMaterial;
}

/**
 *
 */
function overrideTargetMaterial(target) {
  target.traverse((child) => {
    if (!child.isMesh) {
      return;
    }
    const mesh = child;
    const { geometry } = mesh;
    if (geometry && !geometry.getAttribute('uv2')) {
      const uv = geometry.getAttribute('uv');
      if (uv) {
        geometry.setAttribute('uv2', uv);
      }
    }
    const original = mesh.material;
    mesh.userData[MATERIAL_STORE_KEY] = original;
    if (Array.isArray(original)) {
      mesh.material = original.map((mat) => createMaterial(mat));
    } else {
      mesh.material = createMaterial(original);
    }
  });
}

/**
 *
 */
function restoreTargetMaterial(target) {
  target.traverse((child) => {
    if (!child.isMesh) {
      return;
    }
    const mesh = child;
    const stored = mesh.userData[MATERIAL_STORE_KEY];
    if (stored) {
      const { material } = mesh;
      if (Array.isArray(material)) {
        material.forEach((mat) => mat.dispose());
      } else if (material) {
        material.dispose();
      }
      mesh.material = stored;
      delete mesh.userData[MATERIAL_STORE_KEY];
    }
  });
}

