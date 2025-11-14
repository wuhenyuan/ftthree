import * as THREE from 'three';
import { computeObjectBoundingSphere } from './computeObjectBoundingSphere';
import { hemiOctaGridToDir, octaGridToDir } from './octahedronUtils';
import { atlasFragmentShader, atlasVertexShader } from './shaderChunks';

export interface CreateTextureAtlasParams {
  renderer: THREE.WebGLRenderer;
  target: THREE.Object3D;
  useHemiOctahedron: boolean;
  textureSize?: number;
  spritesPerSide?: number;
  cameraFactor?: number;
}

export interface TextureAtlas {
  renderTarget: THREE.WebGLRenderTarget | THREE.WebGLMultipleRenderTargets;
  albedo: THREE.Texture;
  normalDepth: THREE.Texture;
  orm: THREE.Texture;
}

const sharedCamera = new THREE.OrthographicCamera();
const sharedSphere = new THREE.Sphere();
const sharedScissor = new THREE.Vector4();
const sharedViewport = new THREE.Vector4();
const sharedCoords = new THREE.Vector2();
const sharedClearColor = new THREE.Color();

const MATERIAL_STORE_KEY = 'octahedral_originalMaterial';
const ATLAS_TARGET_COUNT = 3;

export function createTextureAtlas(params: CreateTextureAtlasParams): TextureAtlas {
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

  let caughtError: unknown;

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

interface RenderSpriteParams {
  row: number;
  col: number;
  spritesPerSide: number;
  spriteSize: number;
  useHemiOctahedron: boolean;
  renderer: THREE.WebGLRenderer;
  target: THREE.Object3D;
  boundingSphere: THREE.Sphere;
  cameraFactor: number;
}

function renderSprite(params: RenderSpriteParams): void {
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
  // 直接渲染 target，不需要 Scene（参考项目的方式）
  // 烘焙 shader 本身是无光照的，只输出纯 albedo
  renderer.render(target, sharedCamera);
}

function updateCamera(boundingSphere: THREE.Sphere, cameraFactor: number): void {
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

interface RendererState {
  renderTarget: THREE.WebGLRenderTarget | null;
  scissorTest: boolean;
  clearAlpha: number;
  clearColor: THREE.Color;
  pixelRatio: number;
  scissor: THREE.Vector4;
  viewport: THREE.Vector4;
}

interface SetupRendererResult {
  renderTarget: THREE.WebGLRenderTarget | THREE.WebGLMultipleRenderTargets;
  textures: THREE.Texture[];
  oldState: RendererState;
}

function setupRenderer(renderer: THREE.WebGLRenderer, atlasSize: number): SetupRendererResult {
  const oldState: RendererState = {
    renderTarget: renderer.getRenderTarget(),
    scissorTest: renderer.getScissorTest(),
    clearAlpha: renderer.getClearAlpha(),
    clearColor: renderer.getClearColor(sharedClearColor).clone(),
    pixelRatio: renderer.getPixelRatio(),
    scissor: sharedScissor.clone(),
    viewport: sharedViewport.clone(),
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
  // 使用 LinearSRGBColorSpace，与参考项目保持一致
  // 烘焙 shader 中的 linearToOutputTexel 会转换到正确的颜色空间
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

  return { renderTarget, textures, oldState };
}

function restoreRenderer(renderer: THREE.WebGLRenderer, state: RendererState): void {
  renderer.setRenderTarget(state.renderTarget);
  renderer.setScissorTest(state.scissorTest);
  renderer.setViewport(state.viewport.x, state.viewport.y, state.viewport.z, state.viewport.w);
  renderer.setScissor(state.scissor.x, state.scissor.y, state.scissor.z, state.scissor.w);
  renderer.setPixelRatio(state.pixelRatio);
  renderer.setClearColor(state.clearColor, state.clearAlpha);
}

function createAtlasRenderTarget(atlasSize: number): THREE.WebGLRenderTarget | THREE.WebGLMultipleRenderTargets {
  const multiCtor = (THREE as unknown as { WebGLMultipleRenderTargets?: typeof THREE.WebGLMultipleRenderTargets })
    .WebGLMultipleRenderTargets;

  if (typeof multiCtor === 'function') {
    return new multiCtor(atlasSize, atlasSize, ATLAS_TARGET_COUNT, { generateMipmaps: true });
  }

  // 老版本 three.js 只能退化为单 render target，渲染时会在上层抛错提示不支持多渲染目标
  return new THREE.WebGLRenderTarget(atlasSize, atlasSize, { generateMipmaps: true });
}

function getRenderTargetTextures(
  renderTarget: THREE.WebGLRenderTarget | THREE.WebGLMultipleRenderTargets
): THREE.Texture[] {
  const rt = renderTarget as any;

  if (Array.isArray(rt.textures)) {
    return rt.textures as THREE.Texture[];
  }

  if (Array.isArray(rt.texture)) {
    return rt.texture as THREE.Texture[];
  }

  return rt.texture ? [rt.texture as THREE.Texture] : [];
}

type SupportedSourceMaterial = THREE.MeshStandardMaterial | THREE.MeshPhongMaterial | THREE.MeshBasicMaterial;

function toSupportedMaterial(original: THREE.Material): SupportedSourceMaterial {
  if (original instanceof THREE.MeshStandardMaterial || original instanceof THREE.MeshPhongMaterial || original instanceof THREE.MeshBasicMaterial) {
    return original;
  }

  const fallback = new THREE.MeshStandardMaterial({ color: 0xffffff });
  fallback.copy(original as THREE.Material);
  return fallback;
}

function createMaterial(originalMaterial: THREE.Material): THREE.ShaderMaterial {
  const material = toSupportedMaterial(originalMaterial);
  const materialAny = material as any;

  const map = material.map ?? undefined;
  const alphaMap = material.alphaMap ?? undefined;
  const normalMap = materialAny.normalMap ?? undefined;
  const bumpMap = materialAny.bumpMap ?? undefined;
  const displacementMap = materialAny.displacementMap ?? undefined;
  const roughnessMap = materialAny.roughnessMap ?? undefined;
  const metalnessMap = materialAny.metalnessMap ?? undefined;
  const aoMap = materialAny.aoMap ?? undefined;

  const uniforms: Record<string, THREE.IUniform> = {
    diffuse: { value: material.color },
    opacity: { value: material.opacity },
    roughness: { value: 'roughness' in materialAny ? materialAny.roughness ?? 1 : 1 },
    metalness: { value: 'metalness' in materialAny ? materialAny.metalness ?? 0 : 0 },
    aoMapIntensity: { value: materialAny.aoMapIntensity ?? 1 },
  };

  if (map) {
    uniforms.map = { value: map };
    uniforms.mapTransform = { value: map.matrix };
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
    uniforms.bumpScale = { value: materialAny.bumpScale ?? 1 };
  }

  if (displacementMap) {
    uniforms.displacementMap = { value: displacementMap };
    uniforms.displacementMapTransform = { value: displacementMap.matrix };
    uniforms.displacementScale = { value: materialAny.displacementScale ?? 1 };
    uniforms.displacementBias = { value: materialAny.displacementBias ?? 0 };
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

  const defines: Record<string, string> = {};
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

  const shaderParams: THREE.ShaderMaterialParameters = {
    uniforms,
    defines,
    vertexShader: atlasVertexShader,
    fragmentShader: atlasFragmentShader,
    glslVersion: THREE.GLSL3,
    transparent: material.transparent,
    side: material.side,
    alphaTest: material.alphaTest,
    alphaHash: 'alphaHash' in material ? material.alphaHash : false,
    depthWrite: 'depthWrite' in material ? material.depthWrite : true,
    depthTest: 'depthTest' in material ? material.depthTest : true,
    blending: material.blending,
    blendSrc: material.blendSrc,
    blendDst: material.blendDst,
    blendEquation: material.blendEquation,
    premultipliedAlpha: material.premultipliedAlpha,
    alphaToCoverage: 'alphaToCoverage' in material ? material.alphaToCoverage : false,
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
      shader.normalMapTangentSpace = materialAny.normalMapType === THREE.TangentSpaceNormalMap;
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
    shader.flatShading = materialAny.flatShading ?? false;
  };

  return shaderMaterial;
}

function overrideTargetMaterial(target: THREE.Object3D): void {
  target.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) {
      return;
    }
    const mesh = child as THREE.Mesh;
    const geometry = mesh.geometry as THREE.BufferGeometry | undefined;
    if (geometry && !geometry.getAttribute('uv2')) {
      const uv = geometry.getAttribute('uv');
      if (uv) {
        geometry.setAttribute('uv2', uv);
      }
    }
    const original = mesh.material as THREE.Material | THREE.Material[];
    mesh.userData[MATERIAL_STORE_KEY] = original;
    if (Array.isArray(original)) {
      mesh.material = original.map((mat) => createMaterial(mat));
    } else {
      mesh.material = createMaterial(original);
    }
  });
}

function restoreTargetMaterial(target: THREE.Object3D): void {
  target.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) {
      return;
    }
    const mesh = child as THREE.Mesh;
    const stored = mesh.userData[MATERIAL_STORE_KEY];
    if (stored) {
      const material = mesh.material as THREE.Material | THREE.Material[];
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

