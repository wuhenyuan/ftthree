import {
  MeshStandardMaterial,
  WebGLRenderTarget,
  Vector3,
  Vector4,
  Matrix4,
  Matrix3,
  TextureLoader,
  ShaderMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Mesh,
  RepeatWrapping,
  LinearFilter
} from 'three';
import ringOrigin from '../assets/texture/ring_origin.png';

/**
 * 继承于标准材质的扫光实现
 */
/* eslint-disable no-param-reassign */
class MeshStandardWithFlowMaterial extends MeshStandardMaterial {
  /**
   * 外部不应再赋值 `onBeforeRender` 和 `onBeforeRender`，否则内部定义的会被覆盖
   *
   * @param {THREE.MeshStandardMaterialParameters} parameters
   */
  constructor(parameters) {
    super(parameters);

    /** @private */
    this._uniforms = undefined;
    /** @private */
    this._animationStartTime = -1.0;
    /** @private */
    this._flowTextureRT = new WebGLRenderTarget(4096, 4096);
    /** @private */
    this._flowTextureRTNeedUpdate = true;

    /** 光的原点 */
    this.lightOrigin = new Vector3(0.0, 0.0, 0.0);
    /** 光的颜色 */
    this.lightColor = new Vector4(0.27843139, 0.98823529, 0.90588236, 1.0);
    /** 光强 */
    this.lightIntensity = 1.0;

    this._flowMapPatternTexture =null;

    this.speed = 1;
    new TextureLoader().load(ringOrigin,(texture)=>{
        this._flowMapPatternTexture = texture;
        this._flowMapPatternTexture.wrapS = RepeatWrapping;
        this._flowMapPatternTexture.wrapT = RepeatWrapping;
        this._flowMapPatternTexture.magFilter = LinearFilter;
        this._flowMapPatternTexture.minFilter = LinearFilter;
    }); // 扫光纹理

    this.addEventListener('dispose', event => {
      event.target?._flowTextureRT?.dispose();
    });
  }

  /**
   * @param program
   * @private
   */
  onBeforeCompile(program) {
    this._uniforms = program.uniforms;
    const uniforms = this._uniforms;

    uniforms.uFlowEnabled = { value: true };
    uniforms.uFlowMatrix = { value: new Matrix4().makeScale(0.0, 0.0, 0.0) };
    uniforms.uFlowTexture = { value: undefined };
    uniforms.uLightOrigin = { value: this.lightOrigin };
    uniforms.uLightColor = { value: this.lightColor };
    uniforms.uLightIntensity = { value: this.lightIntensity };

    program.vertexShader = /* glsl */ `
        varying vec2 vFlowUV;
        uniform mat4 uFlowMatrix;
        uniform vec3 uLightOrigin;
      ${program.vertexShader}`;
    program.vertexShader = program.vertexShader.replace(
      /#include\s*<worldpos_vertex>/,
      /* glsl */ `
        #include <worldpos_vertex>
  
        {
          vec4 worldPosition = vec4( transformed, 1.0 );
  
          #ifdef USE_INSTANCING
  
            worldPosition = instanceMatrix * worldPosition;
  
          #endif
  
          worldPosition = modelMatrix * worldPosition;
  
          vec4 flowUVLocal = uFlowMatrix * (worldPosition + vec4(uLightOrigin, 1));
          vFlowUV = vec2(flowUVLocal.x, -flowUVLocal.y + flowUVLocal.z) + 0.5;
        }
      `
    );

    program.fragmentShader = /* glsl */ `
        varying vec2 vFlowUV;
        uniform sampler2D uFlowTexture;
        uniform bool uFlowEnabled;
        uniform vec4 uLightColor;
        uniform float uLightIntensity;
      ${program.fragmentShader}`;

    program.fragmentShader = program.fragmentShader.replace(
      /vec3\s+totalEmissiveRadiance\s*=\s*emissive\s*;/,
      /* glsl */ `
        vec3 totalEmissiveRadiance = emissive;
        totalEmissiveRadiance += vec3(0.1);
  
        // 2. 混合 flow texture
        bool needBlendFlowTexture =
          uFlowEnabled &&
          all(greaterThan(vFlowUV, vec2(0.0))) &&
          all(lessThan(vFlowUV, vec2(1.0)));
        vec4 flowTexel = texture2D(uFlowTexture, vFlowUV);
        if (needBlendFlowTexture) {
          totalEmissiveRadiance.rgb += flowTexel.rgb * uLightColor.rgb * uLightIntensity;
        }
      `
    );
  }

  /**
   *
   * @param {THREE.WebGLRenderer} renderer
   * @param {THREE.WebGLRenderTarget} renderTarget
   * @param {THREE.Texture} patternTexture
   * @param {THREE.Matrix3} uvMatrix
   * @param {THREE.Vector4} blendColor
   * @param {number} intensity
   * @returns
   */
  updateFlowTextureRT(renderer, renderTarget, patternTexture, uvMatrix, blendColor, intensity) {
    const widthRTT = renderTarget.width;
    const heightRTT = renderTarget.height;
    const cameraRTT = new OrthographicCamera(
      -widthRTT / 2,
      widthRTT / 2,
      heightRTT / 2,
      -heightRTT / 2,
      -10000,
      10000
    );
    cameraRTT.position.z = 100;

    const materialRTT = new ShaderMaterial({
      uniforms: {
        image: { value: patternTexture },
        uvMatrix: { value: uvMatrix },
        shape: { value: 1 },
        blend: { value: blendColor },
        intensity: { value: intensity }
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
          vUv = gl_Position.xy / gl_Position.w / 2.0;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        precision highp int;
        const float pi2 = 6.2831853;
        uniform sampler2D image;
        uniform mat3 uvMatrix; // (0.8, 3.0, 1.0)
        uniform int shape; // 1
        uniform vec4 blend; // 0.27843139, 0.98823529, 0.90588236, 1.00000000
        uniform float intensity; // 0.9
        varying vec2 vUv;
        void main() {
          vec2 uv;
          float angle = atan(vUv.y, vUv.x) / pi2 + 0.5;
          if (shape == 0) {
            uv = vUv + 0.5;
          } else if (shape == 1) {
            uv = vec2(length(vUv) * 2.0, angle);
          } else {
            float step = 1.0 / float(shape + 1);
            float modAngle = mod(angle, step) - step * 0.5;
            uv = vec2(length(vUv) * 2.0 * cos(modAngle * pi2) , angle);
          }
          vec4 color = texture2D(image, vec2((uvMatrix * vec3(uv, 1.0)).xy));// * blend;
          gl_FragColor = color * color.a;// * intensity;
        }
      `
    });

    const planeRTT = new PlaneGeometry(widthRTT, heightRTT);
    const quadRTT = new Mesh(planeRTT, materialRTT);
    quadRTT.position.z = -100;

    const sceneRTT = new Scene();
    sceneRTT.add(quadRTT);

    const originalRT = renderer.getRenderTarget();
    renderer.setRenderTarget(renderTarget);
    renderer.clear();
    renderer.render(sceneRTT, cameraRTT);
    renderer.setRenderTarget(originalRT);

    materialRTT.dispose();
    planeRTT.dispose();

    return renderTarget;
  }

  
  set Flow(value) {
    this._flowTextureRTNeedUpdate = value;
  }

  get flow() {
    return this._flowTextureRTNeedUpdate;
  }

  /**
   * @param renderer
   * @private
   */
  onBeforeRender(renderer) {
    if (this._flowTextureRTNeedUpdate) {
      this.updateFlowTextureRT(
        renderer,
        this._flowTextureRT,
        this._flowMapPatternTexture,
        new Matrix3().fromArray([0.8, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 1.0]),
        this.lightColor,
        this.lightIntensity
      );
      // this._flowTextureRTNeedUpdate = false;
    }

    const uniforms = this._uniforms;
    if (uniforms) {
      const animationElapseSeconds = (performance.now() - this._animationStartTime) / 40000.0;
      const x = Math.min(1.0, animationElapseSeconds);
      const y = this.animateTimingFunc(x);
      const size = 1000.0;
      const scale = y / size;
      // scale 应该从大变小，
      uniforms.uFlowMatrix.value = new Matrix4().makeScale(scale, 0.0, scale);

      uniforms.uFlowTexture.value = this._flowTextureRT.texture;

      uniforms.uFlowEnabled.value = this._animationStartTime > 0.0;

      uniforms.uLightIntensity.value = this.lightIntensity;
      uniforms.uLightColor.value = this.lightColor;
    }
  }

  /**
   * 触发扫光动画
   */
  dropLight() {
    console.log('启动扫光啦');
    this._animationStartTime = performance.now();
  }

  /**
   * 如果想要自定义动画速度，则可以重置该函数
   * @param {number} x
   * @returns {number}
   */
  animateTimingFunc(x) {
    // eslint-disable-next-line no-restricted-properties
    return -Math.pow(x, 0.1) + 1;
  }
}

export default MeshStandardWithFlowMaterial;
