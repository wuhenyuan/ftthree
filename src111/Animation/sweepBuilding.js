/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-03-10 15:22:32
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-01-23 09:56:10
 * @FilePath: \ftthreev3\ftthree\src\Animation\explodeLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import {
  Clock,
  Color,
  Matrix4,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  RGBAFormat,
  NearestFilter,
  DepthTexture,
  TextureLoader
} from 'three';
import sweepBack from '../assets/texture/sweep.png';

class SweepBuilding {
  /**
   * @description 建筑扫光v2.0版本
   * @param {Viewer} viewer
   * @param {object} options - 参数
   *
   */
  constructor(viewer, options) {
    const defaultOptions = {
      maxRange: 200,
      scanRange: 0,
      scanWidth: 0.1,
      // lineSb: 1,
      // lineWidth: 0.002,
      scanColor: 0xff,
      // scanLineColor: 0xff0000,
      scanSpeed: 10
    };
    const curOpt = { ...defaultOptions, ...options };
    this.exSpeed = null;
    this.name = 'sweepBuilding';
    this.clock = new Clock();
    this.viewer = viewer;
    // let time = 0;
    this.id = 111;
    Object.assign(this, curOpt);
    this.createSweep(curOpt);
  }

  createSweepMaterial({
    maxRange = 50,
    scanRange = 0,
    scanWidth = 0.1,
    // lineSb = 1,
    // lineWidth = 0.002,
    scanColor = 0xff
    // scanLineColor = 0xcdcd21
  }) {
    const vector = new Vector3(0, 0, 0); // 变更为可传入
    const postMaterial = new ShaderMaterial({
      defines: {
        PERSPECTIVE_CAMERA: 1
      },
      uniforms: {
        resolution: {
          value: new Vector2(this.depthRenderTarget.width, this.depthRenderTarget.height)
        },
        cameraProjectionMatrix: {
          value: new Matrix4()
        },
        cameraInverseProjectionMatrix: {
          value: new Matrix4()
        },
        projScreenMatrixInverse: {
          value: new Matrix4()
        },
        uMatrixWorld: { value: this.viewer.camera.matrixWorld },
        cameraNear: {
          value: this.viewer.camera.near
        },
        cameraFar: {
          value: this.viewer.camera.far
        },
        tDiffuse: {
          value: null
        },
        tDepth: {
          value: null
        },
        scanCenter: {
          value: vector
        },
        maxRange: {
          value: maxRange
        },
        scanRange: {
          value: scanRange
        },
        scanWidth: {
          value: scanWidth
        },
        // lineSb: {
        //   value: lineSb
        // },
        // lineWidth: {
        //   value: lineWidth
        // },
        scanColor: {
          value: new Color(scanColor)
        },
        // scanLineColor: {
        //   value: new Color(scanLineColor)
        // },
        scanTexture: {
          value: new TextureLoader().load(sweepBack) // 混合扫描纹理
        }
      },
      vertexShader: `varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);}`,
      fragmentShader: `#include <packing>
      #define PI 3.141592653589793
      varying vec2 vUv;
      uniform mat4 cameraProjectionMatrix;
      uniform mat4 cameraInverseProjectionMatrix;
      uniform mat4 projScreenMatrixInverse;
      uniform vec2 resolution;
      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform float cameraNear;
      uniform float cameraFar;
      uniform vec3 scanCenter;
      uniform float maxRange;
      uniform float scanRange;
      uniform float scanWidth;
      uniform vec3 scanColor;
      uniform sampler2D scanTexture;
      const vec3 rgb_to_g = vec3(0.2126, 0.7152, 0.0722);
      float getDepth( const in vec2 screenPosition ) {
      return texture2D( tDepth, screenPosition ).x;
    }
    float getLinearDepth( const in vec2 screenPosition ) {
      #if PERSPECTIVE_CAMERA == 1
      float fragCoordZ = texture2D( tDepth, screenPosition ).x;
      float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
       return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
       #else
       return texture2D( tDepth, screenPosition ).x;
       #endif
      }
      float getViewZ( const in float depth ) {
      #if PERSPECTIVE_CAMERA == 1
       return perspectiveDepthToViewZ( depth, cameraNear, cameraFar );
       #else
       return orthographicDepthToViewZ( depth, cameraNear, cameraFar );
        #endif
       }
       vec3 getViewPosition( const in vec2 screenPosition, const in float depth, const in float viewZ ) {
            float clipW = cameraProjectionMatrix[2][3] * viewZ + cameraProjectionMatrix[3][3];
            vec4 clipPosition = vec4( ( vec3( screenPosition, depth ) - 0.5 ) * 2.0, 1.0 );
            clipPosition *= clipW;
            return ( cameraInverseProjectionMatrix * clipPosition ).xyz;
           }
            vec3 getWorldPosition( const in vec2 screenPosition, const in float depth) {
               vec4 ndc = vec4( ( vec3( screenPosition, depth ) - 0.5 ) * 2.0, 1.0 );
               vec4 worldPos = projScreenMatrixInverse * ndc ;
               worldPos /= worldPos.w;
               return worldPos.xyz;
              }
              float getSlobel(){
                 float sobelWidth = 4.0;
                 vec2 texel = vec2( sobelWidth / resolution.x, sobelWidth / resolution.y );
                 const mat3 Gx = mat3( -1, -2, -1, 0, 0, 0, 1, 2, 1 ); // x direction kernel
                  const mat3 Gy = mat3( -1, 0, 1, -2, 0, 2, -1, 0, 1 ); // y direction kernel // fetch the 3x3 neighbourhood of a fragment
                 // first column
                 float tx0y0 = dot(texture2D( tDiffuse, vUv + texel * vec2( -1, -1 ) ).rgb,rgb_to_g);
                 float tx0y1 = dot(texture2D( tDiffuse, vUv + texel * vec2( -1,  0 ) ).rgb,rgb_to_g);
                 float tx0y2 = dot(texture2D( tDiffuse, vUv + texel * vec2( -1,  1 ) ).rgb,rgb_to_g);
                  // second column
                  float tx1y0 = dot(texture2D( tDiffuse, vUv + texel * vec2(  0, -1 ) ).rgb,rgb_to_g);
                  float tx1y1 = dot(texture2D( tDiffuse, vUv + texel * vec2(  0,  0 ) ).rgb,rgb_to_g);
                  float tx1y2 = dot(texture2D( tDiffuse, vUv + texel * vec2(  0,  1 ) ).rgb,rgb_to_g);
                   // third column
                   float tx2y0 = dot(texture2D( tDiffuse, vUv + texel * vec2(  1, -1 ) ).rgb,rgb_to_g);
                  float tx2y1 = dot(texture2D( tDiffuse, vUv + texel * vec2(  1,  0 ) ).rgb,rgb_to_g);
                  float tx2y2 = dot(texture2D( tDiffuse, vUv + texel * vec2(  1,  1 ) ).rgb,rgb_to_g);
                   // gradient value in x direction
                   float valueGx = Gx[0][0] * tx0y0 + Gx[1][0] * tx1y0 + Gx[2][0] * tx2y0 +
                   Gx[0][1] * tx0y1 + Gx[1][1] * tx1y1 + Gx[2][1] * tx2y1 +
                   Gx[0][2] * tx0y2 + Gx[1][2] * tx1y2 + Gx[2][2] * tx2y2;
                    // gradient value in y direction
                    float valueGy = Gy[0][0] * tx0y0 + Gy[1][0] * tx1y0 + Gy[2][0] * tx2y0 +
                     Gy[0][1] * tx0y1 + Gy[1][1] * tx1y1 + Gy[2][1] * tx2y1 +
                     Gy[0][2] * tx0y2 + Gy[1][2] * tx1y2 + Gy[2][2] * tx2y2;
                      // magnitute of the total gradient
                      float G = sqrt( ( valueGx * valueGx ) + ( valueGy * valueGy ) );
                      return G;
                    }
                    void main() {
                      vec4 diffuse = texture2D( tDiffuse, vUv );
                      float depth = getDepth( vUv );
                      float viewZ = getViewZ( depth );
                      float linearDepth = getLinearDepth( vUv );
                      vec3 viewPosition = getViewPosition( vUv, depth, viewZ );
                      vec3 worldPosition = getWorldPosition( vUv, depth );
                      float slobel = getSlobel();
                      float pixelDistance = distance(worldPosition.xyz, scanCenter.xyz);
                      vec3 color = vec3(0.0,0.0,1.0);
                      float _ScanRange = scanRange;
                      float _ScanWidth = scanWidth;
                      float _MaxRange = maxRange;
                      float percent;
                      if (_ScanRange - pixelDistance > 0.0 && linearDepth < 1.0){
                        float scanPercent = 1.0 - (_ScanRange - pixelDistance) / _ScanWidth;
                        float maxPercent = 1.0 - (_MaxRange - pixelDistance) / _ScanWidth;
                        percent = mix(1.0,0.0,clamp(scanPercent / maxPercent,0.0,1.0));
                      } else {
                        percent = 0.0;
                      }
                        float edgeCircleMask1 = clamp(pow(pixelDistance / 5.0, 2.0),0.0,1.0);
                        // float edgeCircleMask2 = 1.0 - clamp(round(cos(pixelDistance * 2.0 * PI / lineSb) + 1.5-lineWidth),0.0,1.0) + slobel;
                        vec3 scanT = texture2D(scanTexture,vUv).rgb;
                        vec3 dst_color = mix(diffuse.rgb,scanT,pow(percent, 2.0)*edgeCircleMask1);
                        // dst_color = mix(dst_color,scanColor,percent*edgeCircleMask1);
                        gl_FragColor = vec4(dst_color,diffuse.a);
                      }`
    });

    return postMaterial;
  }

  //
  createSweep(options) {
    this.depthRenderTarget = new WebGLRenderTarget(
      this.viewer.canvas.clientWidth * this.viewer.renderer.getPixelRatio(),
      this.viewer.canvas.clientHeight * this.viewer.renderer.getPixelRatio(),
      {
        format: RGBAFormat,
        minFilter: NearestFilter,
        magFilter: NearestFilter,
        generateMipmaps: false,
        encoding: this.viewer.renderer.outputEncoding,
        depthTexture: new DepthTexture()
      }
    );
    this.postCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMaterial = this.createSweepMaterial(options);
    const mesh = new Mesh(new PlaneGeometry(2, 2), this.postMaterial);
    mesh.name = 'sweepBuilding';
    this.postScene = new Scene();
    this.postScene.add(mesh);
    this.postMaterial.uniforms.cameraProjectionMatrix.value.copy(
      this.viewer.camera.projectionMatrix
    );
    this.postMaterial.uniforms.cameraInverseProjectionMatrix.value.copy(
      this.viewer.camera.projectionMatrixInverse
    );
    this.postMaterial.uniforms.tDiffuse.value = this.depthRenderTarget.texture;
    this.postMaterial.uniforms.tDepth.value = this.depthRenderTarget.depthTexture;
  }

  update() {
    this.viewer.renderer.setRenderTarget(this.depthRenderTarget);
    this.viewer.renderer.render(this.viewer.scene, this.viewer.camera); // 重新渲染一次
    this.postMaterial.uniforms.projScreenMatrixInverse.value
      .multiplyMatrices(this.viewer.camera.projectionMatrix, this.viewer.camera.matrixWorldInverse)
      .invert();
    const delta = this.clock.getDelta();
    this.postMaterial.uniforms.scanRange.value += delta * this.scanSpeed;
    if (this.postMaterial.uniforms.scanRange.value >= this.postMaterial.uniforms.maxRange.value)
      this.postMaterial.uniforms.scanRange.value = 0;
    this.viewer.renderer.setRenderTarget(null);
    this.viewer.renderer.render(this.postScene, this.postCamera);
  }

  /**
   * @description  开启或关闭，布尔值，true开启科技风格和扫光，false恢复原材质和关闭扫光。
   * @param {boolean} bool - 是否开启
   */
  enabled(bool) {
    if (bool === true) {
      // 开启动画
      this.clock = new Clock();
      this.viewer.animationManager.regist(
        this.name.concat('Update_', this.id),
        this.update.bind(this)
      );
    } else {
      this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
    }
  }

  /**
   * @description 销毁动效
   */
  destroy() {
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default SweepBuilding;
