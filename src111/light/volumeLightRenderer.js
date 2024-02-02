/* eslint-disable no-param-reassign */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-restricted-syntax */
import {
  ShaderChunk,
  ShaderLib,
  UniformsUtils,
  DataTexture,
  RGBAFormat,
  FloatType,
  Vector3,
  Color,
  Vector4
} from 'three';

const shaderIDs = {
  MeshLambertMaterial: 'lambert',
  MeshPhongMaterial: 'phong',
  MeshPhysicalMaterial: 'physical'
};
if (!ShaderChunk.VOLUME_LIGHT_SIGN) {
  ShaderChunk.lights_pars_begin += `
  #if defined VOLUME_LIGHT
      struct VLight {
      vec3 position;
      vec3 color;
    float distance;
      float decay;
    };
    void getVolumeLightInfo( const in VLight vLight, const in GeometricContext geometry, out IncidentLight light ) {

      vec3 lVector = vLight.position - geometry.position;

      light.direction = normalize( lVector );

      float lightDistance = length( lVector );

      light.color = vLight.color;
      light.color *= getDistanceAttenuation( lightDistance, vLight.distance, vLight.decay );
      light.visible = ( light.color != vec3( 0.0 ) );

    }
      uniform vec4 resolutionData;
      uniform sampler2D resolutionTexture;
      uniform sampler2D volumeLightTexture;
      uniform float pixelRatio;
      uniform float lightCount;
      uniform float screenSubdivide;
      uniform int passageCount;
  #endif
  `;

  ShaderChunk.lights_fragment_end += `
  #if defined VOLUME_LIGHT
      vec2 lUv = floor(gl_FragCoord.xy / pixelRatio / resolutionData.xy * screenSubdivide) / screenSubdivide + resolutionData.zw;
      //vec2 lUv = (gl_FragCoord.xy + 0.5) / pixelRatio / resolutionData.xy;
      vec4 chunk = texture2D(resolutionTexture, lUv);
      for (int i=0; i < 4; i++) {
          float chunkVal = chunk.x;
          chunk.xyzw = chunk.yzwx;
          if(chunkVal == 0.){ continue; }
          float chunkDiv = 8388608.;
          for (int j=0; j < passageCount; j++) {
              if (chunkVal < chunkDiv) {  chunkDiv *= 0.5; continue; }
              chunkVal -= chunkDiv;
              chunkDiv *= 0.5;
              VLight vLight;
              float uvx = (float(passageCount * i + j) + 0.5) / lightCount;
              vec4 lightData = texture2D(volumeLightTexture, vec2( uvx, 0.));
              vec4 lightColor = texture2D(volumeLightTexture, vec2( uvx, 1.));
              vLight.position = lightData.xyz;
              vLight.distance = lightData.w;
              vLight.color = lightColor.rgb;
              vLight.decay = lightColor.a;
              getVolumeLightInfo( vLight, geometry, directLight );
              RE_Direct( directLight, geometry, material, reflectedLight );
          }
      }
  #endif
  `;

  ShaderChunk.VOLUME_LIGHT_SIGN = true;
}
const uvector3 = new Vector3();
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

class VolumeLightRenderer {
  constructor(renderer, camera) {
    this.renderer = renderer;
    // this.scene = scene;
    this.camera = camera;

    this.expansion();

    this.resize(renderer.domElement.width, renderer.domElement.height);

    this.setupPixelRatio();

    this.lights = [];
    this.materials = [];
  }

  expansion() {
    this.expansionUniforms();
  }

  // 光照材质推展uniform
  expansionUniforms() {
    // eslint-disable-next-line guard-for-in
    for (const type in shaderIDs) {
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
    }
  }

  setupUniforms(uniforms) {
    if (!uniforms || uniforms.lightCount === Config.lightCount) return;
    const uForms = uniforms;
    uForms.resolutionData = Config.resolutionData;
    uForms.resolutionTexture = Config.resolutionTexture;
    uForms.volumeLightTexture = Config.volumeLightTexture;
    uForms.pixelRatio = Config.pixelRatio;
    uForms.screenSubdivide = Config.screenSubdivide;
    uForms.lightCount = Config.lightCount;
    uForms.passageCount = Config.passageCount;
  }

  // 注册材质
  registerMaterial(mtl) {
    // eslint-disable-next-line no-underscore-dangle
    if (!mtl || mtl._isRegister || !this.materials) return;
    mtl._isRegister = true;
    mtl.defines = {
      ...mtl.defines,
      VOLUME_LIGHT: ''
    };

    this.materials.push(mtl);
  }

  // 注册光
  registerLight(vLight) {
    if (!vLight || vLight._isRegister) return;
    vLight._isRegister = true;
    this.lights.push(vLight);

    this.binEvent(vLight);
    this.setupVolumeLightTexture();
    this.render();
    // eslint-disable-next-line consistent-return
    return vLight;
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
    delete this.lights;
    delete this.materials;
    if (Config.resolutionTexture.value) Config.resolutionTexture.value.dispose();
    if (Config.volumeLightTexture.value) Config.volumeLightTexture.value.dispose();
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
    const scope = this;
    const { camera } = scope;
    const { renderer } = scope;
    const rData = Config.resolutionTexture.value.image.data;
    const vData = Config.volumeLightTexture.value.image.data;

    const viewMatrix = camera.matrixWorldInverse;
    rData.fill(0);

    const vector = new Vector3();
    const color = new Color();

    const { lights } = scope;
    const { materials } = scope;

    materials.forEach(material => {
      const { uniforms } = renderer.properties.get(material);
      scope.setupUniforms(uniforms);
    });

    const scaleFactor = this.useLegacyLights === true ? Math.PI : 1;
    lights.forEach((light, index) => {
      if (!light.visible) return;
      vector.setFromMatrixPosition(light.matrixWorld);

      camera.updateProjectionMatrix();
      const sBounds = scope.getScreenBounds(camera, vector, light.distance);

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
          // eslint-disable-next-line no-bitwise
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
      uvector3.copy(position);
      // eslint-disable-next-line no-bitwise
      uvector3.x += i & 1 ? distance : -distance;
      // eslint-disable-next-line no-bitwise
      uvector3.y += i & 2 ? distance : -distance;
      // eslint-disable-next-line no-bitwise
      uvector3.z += i & 4 ? distance : -distance;
      const vector = uvector3.project(camera);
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
    return !this.renderer?.physicallyCorrectLights;
  }
}

export default VolumeLightRenderer;
