import {
  AdditiveBlending,
  Box2,
  BufferGeometry,
  Color,
  Texture,
  FramebufferTexture,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  Mesh,
  MeshBasicMaterial,
  RawShaderMaterial,
  UnsignedByteType,
  RepeatWrapping,
  Vector2,
  Vector3,
  Vector4,
  ShaderMaterial,
  TextureLoader
} from 'three';
import { RectangleQuad } from './RectangleQuad';

export class ThreeLensFlare {
  /**
   * 光晕颜色
   * @type {Color}
   */
  color;

  /**
   * 纹理对象
   * @type {Texture}
   */
  texture;

  /**
   * 所属光源
   * @type {Light}
   */
  lightSource;

  /**
   *  创建光晕元素
   * @param {number} size 光晕尺寸（0-1映射到Three.js的像素尺寸）
   * @param {number} position 位置参数（-1到1映射到Three.js的distance参数）
   * @param {Color} color 光晕颜色
   * @param {string} imgUrl 纹理路径
   * @param {LensFlareSystem} system 定义fensflare 所属的 'lensFlareSystem'
   */

  constructor(size, position, color, imgUrl, system) {
    this.size = size;
    this.position = position;
    this.color = color || new Color(1, 1, 1);
    // 加载纹理（Three.js方式）
    const loader = new TextureLoader();
    this.texture = loader.load(imgUrl, texture => {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
    });

    this._system = system;
    system._lensFlares.push(this);
    this.createDrawWrapper();
  }

  createDrawWrapper() {
    this.material = new ShaderMaterial({
      ...ThreeLensFlare.Shader,
      blending: AdditiveBlending, // 融合模式
      transparent: true,
      depthTest: false,
      depthWrite: false
    });
    this.drawWrapper = new RectangleQuad(this.material);
  }

  dispose() {
    if (this.texture) {
      this.texture.dispose();
    }

    // Remove from scene
    const index = this._system.lensFlares.indexOf(this);
    this._system.lensFlares.splice(index, 1);
  }
}

ThreeLensFlare.Shader = {
  name: 'customLensFlare',
  uniforms: {
    color: { value: null },
    viewportMatrix: { value: null },
    sunUV: { value: null },
    cloudEnabled: { value: null },
    textureSampler: { value: null },
    skySampler: { value: null },
    depthSampler: { value: null },
    scale: { value: 1 }
    // exposureSampler: { value: null }
  },

  vertexShader: /* glsl */ `


  varying vec2 vUV;
  uniform mat4 viewportMatrix;
  const vec2 madd = vec2(0.5, 0.5);


  void main() {

      // vUV = position * madd + madd;
      vUV = uv;
      gl_Position = viewportMatrix * vec4(position.xy, 0.0, 1.0);

  }
`,

  fragmentShader: /* glsl */ `

  varying vec2 vUV;

  uniform vec3 color;
  uniform vec2 sunUV;
  uniform bool cloudEnabled;
  uniform sampler2D textureSampler;
  uniform sampler2D skySampler;
  uniform sampler2D depthSampler;
  uniform float scale;
  // uniform sampler2D exposureSampler;


  void main() {


      bool lenFlareShouldEnable = sunUV.x >= 0.0 && sunUV.x <= 1.0 && sunUV.y >= 0.0 && sunUV.y <= 1.0;
      float z = texture2D( depthSampler, sunUV ).r;
      float cloudDensity = cloudEnabled ? ( 1.0 - texture2D( skySampler, sunUV ).a ) : 0.;
      lenFlareShouldEnable = lenFlareShouldEnable && z >= 1.0;
      vec4 colorToV4 = vec4(color, 1.0);
      vec4 newColor = mix( colorToV4, vec4( 0.0 ), lenFlareShouldEnable ? 0.0 : 1.0 );
      newColor *= 1.0 - cloudDensity;

      vec4 baseColor = texture2D( textureSampler, vUV );
      gl_FragColor = baseColor * newColor * vec4(vec3(scale), 1.0);

      // float exposure = texture2D( exposureSampler, vec2( 0.5 ) ).r;
      float exposure = 1.0;
      gl_FragColor.rgb /= exposure;

  }
  `
};
