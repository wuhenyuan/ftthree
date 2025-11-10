import {
  ShaderLib,
  UniformsUtils,
  DataTexture,
  RGBAFormat,
  FloatType,
  Vector3,
  Vector4,
  Color
} from 'three';
import { ObjectUtils } from '../../../../utils/index';

const shaderIDs = {
  MeshLambertMaterial: 'lambert',
  MeshPhongMaterial: 'phong',
  MeshPhysicalMaterial: 'physical'
};
const _vector3 = new Vector3();

const Config = {
  rows: 0,
  cols: 0,
  width: 0,
  height: 0,
  lightCount: { value: 0 },
  resolutionData: { value: null },
  resolutionTexture: { value: null },
  volumeLightTexture: { value: null },
  pixelRatio: { value: 1.0 },
  screenSubdivide: { value: 100 },
  passageCount: { value: 24 }
};

/**
 * 体积光渲染器
 */
export default class VolumeLightRenderer {
  constructor(renderer, camera) {
    this.renderer = renderer;
    // this.scene = scene;
    this.camera = camera;

    this.expansion();

    const size = renderer.getSize(new Vector3());
    this.resize(size.x, size.y);

    this.setupPixelRatio();

    this.lights = [];
    this.materials = [];

    this.enable = false;
  }

  expansion() {
    this.expansionUniforms();
  }

  // 光照材质拓展uniform
  expansionUniforms() {
    Object.keys(shaderIDs).forEach(type => {
      const shader = ShaderLib[shaderIDs[type]];
      if (shader) {
        // this.setupUniforms(shader.uniforms);
        shader.uniforms = UniformsUtils.merge([
          shader.uniforms,
          {
            lightCount: { value: 0 },
            resolutionData: { value: [0, 0, 0, 0] },
            resolutionTexture: { value: null },
            volumeLightTexture: { value: null },
            pixelRatio: { value: null },
            screenSubdivide: { value: null },
            passageCount: { value: null }
          }
        ]);
      }
    });
  }

  setupUniforms(uniforms) {
    if (!uniforms || uniforms.lightCount === Config.lightCount) return;
    uniforms.resolutionData = Config.resolutionData;
    uniforms.resolutionTexture = Config.resolutionTexture;
    uniforms.volumeLightTexture = Config.volumeLightTexture;
    uniforms.pixelRatio = Config.pixelRatio;
    uniforms.screenSubdivide = Config.screenSubdivide;
    uniforms.lightCount = Config.lightCount;
    uniforms.passageCount = Config.passageCount;
  }

  // 注册材质
  registerMaterial(material) {
    if (!this.enable) return;
    if (!material || material._isRegister || !this.materials) return;
    if (
      !material.isMeshLambertMaterial &&
      !material.isMeshPhongMaterial &&
      !material.isMeshStandardMaterial
    )
      return;
    material._isRegister = true;
    material.defines = {
      ...material.defines,
      VOLUME_LIGHT: ''
    };

    this.materials.push(material);
  }

  // 注册对象
  registerObject3d(object3d) {
    if (!this.enable) return;
    object3d.traverse(el => {
      if (el.material) {
        ObjectUtils.utilsTraverseMaterial(el.material, mtl => {
          this.registerMaterial(mtl);
        });
      }
    });
  }

  // 注册光
  registerLight(object) {
    if (!this.enable) return null;
    if (!object || object._isRegister || !object.isVolumeLightNode) return null;
    object._isRegister = true;
    this.lights.push(object);

    this.binEvent(object);
    this.setupVolumeLightTexture();
    this.render();
    return object;
  }

  binEvent(object3d) {
    object3d.addEventListener('removed', () => {
      if (!this.lights || !Array.isArray(this.lights)) return;
      const i = this.lights.indexOf(object3d);
      if (i > -1) {
        this.lights.splice(i, 1);
        this.setupVolumeLightTexture();
      }
    });
  }

  setupVolumeLightTexture() {
    Config.lightCount.value = this.lights.length;
    if (Config.volumeLightTexture.value) {
      Config.volumeLightTexture.value.dispose();
      Config.volumeLightTexture.value = null;
    }
    if (Config.lightCount.value === 0) return;
    Config.volumeLightTexture.value = new DataTexture(
      new Float32Array(Config.lightCount.value * 2 * 4),
      Config.lightCount.value,
      2,
      RGBAFormat,
      FloatType
    );
  }

  dispose() {
    this.lights = undefined;
    this.materials = undefined;

    if (Config.resolutionTexture.value) {
      Config.resolutionTexture.value.dispose();
    }
    if (Config.volumeLightTexture.value) {
      Config.volumeLightTexture.value.dispose();
    }
  }

  resize(width, height) {
    Config.width = width;
    Config.height = height;
    Config.cols = Math.ceil(width / Config.screenSubdivide.value);
    Config.rows = Math.ceil(height / Config.screenSubdivide.value);
    Config.resolutionData.value = new Vector4(width, height, 0.5 / Config.cols, 0.5 / Config.rows);
    Config.resolutionTexture.value = new DataTexture(
      new Float32Array(Config.cols * Config.rows * 4),
      Config.cols,
      Config.rows,
      RGBAFormat,
      FloatType
    );
  }

  setupPixelRatio() {
    Config.pixelRatio.value = this.renderer.getPixelRatio();
  }

  // 渲染
  render() {
    if (!Config.volumeLightTexture.value) return;
    const { camera, renderer, lights, materials } = this;

    const rData = Config.resolutionTexture.value.image.data;
    const vData = Config.volumeLightTexture.value.image.data;

    const viewMatrix = camera.matrixWorldInverse;
    rData.fill(0);
    // vData.fill(0);

    const vector = new Vector3();
    const color = new Color();

    materials.forEach(material => {
      const { uniforms } = renderer.properties.get(material);
      this.setupUniforms(uniforms);
    });

    const scaleFactor = this.useLegacyLights === true ? Math.PI : 1.0;
    lights.forEach((light, index) => {
      if (!light.visible) return;
      camera.updateMatrixWorld(true);
      vector.setFromMatrixPosition(light.matrixWorld);

      camera.updateProjectionMatrix();
      const sBounds = this.getScreenBounds(camera, vector, light.distance);

      vector.applyMatrix4(viewMatrix);
      vector.toArray(vData, 4 * index);
      vData[4 * index + 3] = light.distance <= 0 ? 0.001 : light.distance;
      color
        .copy(light.color)
        .multiplyScalar((light.intensity <= 0 ? 0.001 : light.intensity) * scaleFactor);
      color.toArray(vData, Config.lightCount.value * 4 + 4 * index);
      vData[Config.lightCount.value * 4 + 4 * index + 3] = light.decay;

      if (
        sBounds[1] < 0 ||
        sBounds[0] > Config.width ||
        sBounds[3] < 0 ||
        sBounds[2] > Config.height
      )
        return;
      if (sBounds[0] < 0) sBounds[0] = 0;
      if (sBounds[1] > Config.width) sBounds[1] = Config.width;
      if (sBounds[2] < 0) sBounds[2] = 0;
      if (sBounds[3] > Config.height) sBounds[3] = Config.height;

      const location = Math.floor(index / Config.passageCount.value);
      const step = 23 - (index % Config.passageCount.value);

      for (
        let i = Math.floor(sBounds[2] / Config.screenSubdivide.value);
        i <= Math.ceil(sBounds[3] / Config.screenSubdivide.value);
        i++
      ) {
        for (
          let j = Math.floor(sBounds[0] / Config.screenSubdivide.value);
          j <= Math.ceil(sBounds[1] / Config.screenSubdivide.value);
          j++
        ) {
          rData[(Config.cols * i + j) * 4 + location] |= 1 << step;
        }
      }
    });

    Config.resolutionTexture.value.needsUpdate = true;
    Config.volumeLightTexture.value.needsUpdate = true;
  }

  getScreenBounds(camera, position, distance) {
    // AABB
    let minX = Config.width;
    let maxX = 0;
    let minY = Config.height;
    let maxY = 0;
    const hw = Config.width / 2;
    const hh = Config.height / 2;
    if (camera.position.distanceTo(position) <= distance * 0.85)
      // 距离过近导致计算异常问题
      return [0, Config.width, 0, Config.height];
    /*
             3____4
           7/___8/|
           | 1__|_2
           5/___6/
          * */
    for (let i = 0; i < 8; i++) {
      _vector3.copy(position);
      _vector3.x += i & 1 ? distance : -distance;
      _vector3.y += i & 2 ? distance : -distance;
      _vector3.z += i & 4 ? distance : -distance;
      const vector = _vector3.project(camera);
      const x = vector.x * hw + hw;
      const y = vector.y * hh + hh;
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }

    return [minX, maxX, minY, maxY];
  }

  get useLegacyLights() {
    return this.renderer._useLegacyLights;
  }
}
