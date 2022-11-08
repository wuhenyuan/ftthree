/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-16 19:11:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-08 18:13:17
 * @FilePath: \ftthree\src\Viewer\skyUtils.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import {
  Color,
  Vector3,
  SphereBufferGeometry,
  ShaderMaterial,
  BackSide,
  Mesh,
  sRGBEncoding,
  CubeTextureLoader,
  TextureLoader,
  RepeatWrapping,
  MeshBasicMaterial,
  Vector2,
  DoubleSide,
  Clock,
  SphereGeometry
} from 'three';
/**
 * @description 天空盒
 */
class SkyUtils {
  /**
   ***
   *
   * @description 创建带地平线渐变的天空
   * @param {number} radius -  半径 推荐radius最小值为4000，最大值为20000
   * @param {number}widthSegments -  - 宽度段
   * @param {number}heightSegments - 高度段
   * @param {fthree.Vector3}skyCenter - 天空中心
   * @returns {fthree.Mesh} sky
   */
  static createSky(radius, widthSegments, heightSegments, skyCenter) {
    const vertexShader = `
    varying vec3 vWorldPosition;
    void main() {
      vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
      vWorldPosition = worldPosition.xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
    }`;
    const fragmentShader = `
    uniform vec3 topColor;
    uniform vec3 skylineColor;
    uniform vec3 bottomColor;
    uniform float offset;
    uniform float exponent;
    uniform vec3 skyCenter;
    varying vec3 vWorldPosition;
    void main() {
      vec3 position = vec3(vWorldPosition.x - skyCenter.x, vWorldPosition.y - skyCenter.y, vWorldPosition.z - skyCenter.z);
      float h = normalize( position + offset ).y;
      vec3 color;
      if (h > 0.0) {
        color = mix( skylineColor, topColor, max( pow( max( h, 0.0 ), exponent ), 0.0 ) );
      } else {
        color = mix( skylineColor, bottomColor, max( pow( max( -h, 0.0 ), exponent ), 0.0 ) );
      }
      gl_FragColor = vec4(color , 1.0 );
    }`;
    const uniforms = {
      topColor: { value: new Color(0x86b6f5) },
      skylineColor: { value: new Color(0xffffff) },
      bottomColor: { value: new Color(0x999999) },
      offset: { value: 400 },
      exponent: { value: 0.9 },
      skyCenter: { value: skyCenter || new Vector3() }
    };
    // note that the camera's far distance should bigger than the radius,
    // otherwise, you cannot see the sky
    const skyGeo = new SphereBufferGeometry(radius, widthSegments, heightSegments);
    const skyMat = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      side: BackSide
    });

    const sky = new Mesh(skyGeo, skyMat);
    sky.name = this.NAME;
    sky.userData.selectable = false;
    return sky;
  }

  /**
   * @description 贴图天空盒
   * @param {string} url -  贴图路径
   * @returns {THREE.Texture}  天空纹理
   */
  static createSkyFromTextures(url) {
    const loader = new CubeTextureLoader();
    loader.setPath(url);
    // six pictures in order of: x, -x, y, -y, z, -z, aka, right, left, top, bottom, front, back
    const pictures = ['right.jpg', 'left.jpg', 'top.jpg', 'bottom.jpg', 'front.jpg', 'back.jpg']; // y轴向上
    // 顺时针顺序，顺序为back 270, right 不转 left   旋转180度  front 旋转90度 , z轴向上
    // const pictures = ['back.jpg', 'front.jpg', 'left.jpg', 'right.jpg', 'top.jpg', 'bottom.jpg'];
    return new Promise(resolve => {
      loader.load(pictures, t => {
        // eslint-disable-next-line no-param-reassign
        t.encoding = sRGBEncoding;
        resolve(t);
      });
    });
  }

  /**
   * @description 球形贴图天空
   * @param {number} radius -   半径
   * @param {string} map -  贴图路径
   * @param {Array} positions - 天空盒中心点
   * @returns {THREE.Mesh} sky
   */
  static createSphereSkyBox(radius, map, positions) {
    const loader = new TextureLoader();
    return new Promise(resolve => {
      loader.load(map, texture => {
        const t = texture;
        t.wrapS = RepeatWrapping;
        t.wrapT = RepeatWrapping;
        t.encoding = sRGBEncoding;
        const geometry = new SphereBufferGeometry(radius, 64, 64, 0, 2 * Math.PI, 0, Math.PI);
        // const c = {
        //   map: { type: 't', value: texture },
        //   color: { type: 'c', value: new Color(color) }
        // };
        // const material = new ShaderMaterial({
        //   uniforms: c,
        //   vertexShader:
        //     'precision lowp float;\r\nprecision lowp int;\r\n\r\nvarying vec2 vUv;\r\nvoid main() {\r\n  vUv = uv;\r\n  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\r\n}\r\n',
        //   fragmentShader:
        //     'precision lowp float;\r\nprecision lowp int;\r\n\r\nvarying vec2 vUv;\r\nuniform sampler2D map;\r\nuniform vec3 color;\r\nvoid main() {\r\n  gl_FragColor = texture2D(map, vUv);\r\n  gl_FragColor.rgb *= color;\r\n}\r\n',
        //   side: BackSide,
        //   transparent: false
        // });
        const material = new MeshBasicMaterial({
          map: t,
          side: BackSide,
          fog: false
        });
        const skyBox = new Mesh(geometry, material);
        skyBox.name = 'skybox';
        if (positions && positions.length > 0) skyBox.position.set(...positions);
        resolve(skyBox);
      });
    });
  }

  /**
   * @description 更新球形天空盒
   * @param {THREE.Scene} scene - 场景
   * @param {object} opts - 参数
   * @param {number} opts.radius - 半径
   * @param {string} opts.map - 纹理
   * @param {Array} opts.positions - 数组
   */
  static updateSphereSkybox(scene, { radius, map, positions }) {
    const skyBox = scene.getObjectByName('skybox');
    if (skyBox) {
      skyBox.geometry = new SphereBufferGeometry(radius, 64, 64, 0, 2 * Math.PI, 0, Math.PI);
      const l = new TextureLoader().load(map);
      l.wrapS = RepeatWrapping;
      l.wrapT = RepeatWrapping;
      skyBox.material.uniforms.map.value = l;
      skyBox.position.set(...positions);
    }
  }

  /**
   * @description 动态天空
   * @param {number} cloudSpeed - 云层流动速度
   * @param {number} cloudScale -  - 云朵大小
   * @param {number} cloudInt - 云层色彩
   * @param {string} skycolour1 - 西方天空颜色
   * @param {string} skycolour2 - 东方天空颜色
   * @param {number} radius - 半径
   * @param {number} position - 位置数组
   * @param {*} animationManager - 全局动画管理器
   */

  /**
   * @description 动态天空
   * @param {object} opts -  动态天空参数
   * @param {number} opts.cloudSpeed - 云层流动速度
   * @param {number} opts.cloudScale - 云朵大小
   * @param {number} opts.cloudInt - 云层色彩
   * @param {string} opts.skycolor1 - 西方天空颜色
   * @param  {string} opts.skycolor2 - 东方天空颜色
   * @param {number} opts.radius - 半径
   * @param {Array} opts.position - 位置数组
   * @param {Array} opts.rotation - 旋转数组
   * @param {*} animationManager - 全局动画管理器
   */
  static createDynamicSky(
    { cloudSpeed, cloudScale, cloudInt, skycolor1, skycolor2, radius, position, rotation },
    animationManager
  ) {
    const skyClock = new Clock();
    const color1 = new Color(skycolor1);
    const color2 = new Color(skycolor2);
    const shaderInfo = {
      uniforms: {
        iTime: {
          value: 0
        },
        iResolution: {
          value: new Vector2(1900, 1900)
        },
        iChannel0: {
          value: window.iChannel0
        }
      },
      vs: 'varying vec3 vPosition;varying vec2 vUv;void main() { vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);gl_Position = projectionMatrix * mvPosition;}',
      fs: `
                uniform float ratio;
        
                float PI = 3.1415926;
                uniform float iTime;
                uniform vec2 iResolution; 
                varying vec2 vUv;
                
                const float cloudscale = ${cloudScale};
                const float speed = ${cloudSpeed};       
                const float clouddark = ${cloudInt};
                const float cloudlight = ${cloudInt}*0.6;
                const float cloudcover = 0.1; 
                const float cloudalpha = 8.0;
                const float skytint = ${cloudInt}; 
                const vec3 skycolour1 = vec3(${color1.r}, ${color1.g}, ${color1.b});
                const vec3 skycolour2 = vec3(${color2.r}, ${color2.g}, ${color2.b});
        
                const mat2 m = mat2( 1.6,  1.2, -1.2,  1.6 );
        
                vec2 hash( vec2 p ) {
                    p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3)));
                    return -1.0 + 2.0*fract(sin(p)*43758.5453123);
                }
                float noise( in vec2 p ) {
                    const float K1 = 0.366025404; 
                    const float K2 = 0.211324865; 
                    vec2 i = floor(p + (p.x+p.y)*K1);   
                    vec2 a = p - i + (i.x+i.y)*K2;
                    vec2 o = (a.x>a.y) ? vec2(1.0,0.0) : vec2(0.0,1.0); 
                    vec2 b = a - o + K2;
                    vec2 c = a - 1.0 + 2.0*K2;
                    vec3 h = max(0.5-vec3(dot(a,a), dot(b,b), dot(c,c) ), 0.0 );
                    vec3 n = h*h*h*h*vec3( dot(a,hash(i+0.0)), dot(b,hash(i+o)), dot(c,hash(i+1.0)));
                    return dot(n, vec3(70.0));  
                }
                
                float fbm(vec2 n) {
                    float total = 0.0, amplitude = 0.1;
                    for (int i = 0; i < 7; i++) {
                        total += noise(n) * amplitude;
                        n = m * n;
                        amplitude *= 0.4;
                    }
                    return total;
                }
                
                void main() { 
                    vec2 p = (vUv - 0.5) * 2.0;
                    vec2 uv = p*vec2(iResolution.x/iResolution.y,1.0);    
                    float time = iTime * speed;
                    float q = fbm(uv * cloudscale * 0.5);
                    
                    
                    float r = 0.0;
                    uv *= cloudscale;
                    uv -= q - time;
                    float weight = 0.8;
                    for (int i=0; i<8; i++){
                        r += abs(weight*noise( uv ));
                        uv = m*uv + time;
                        weight *= 0.7;
                    }
                    
                    
                    float f = 0.0;
                    uv = p*vec2(iResolution.x/iResolution.y,1.0);
                    uv *= cloudscale;
                    uv -= q - time;
                    weight = 0.7;
                    for (int i=0; i<8; i++){
                        f += weight*noise( uv );
                        uv = m*uv + time;
                        weight *= 0.6;
                    }
                    
                    f *= r + f;
                    
                    
                    float c = 0.0;
                    time = iTime * speed * 2.0;
                    uv = p*vec2(iResolution.x/iResolution.y,1.0);
                    uv *= cloudscale*2.0;
                    uv -= q - time;
                    weight = 0.4;
                    for (int i=0; i<7; i++){
                        c += weight*noise( uv );
                        uv = m*uv + time;
                        weight *= 0.6;
                    }
                    
                    
                    float c1 = 0.0;
                    time = iTime * speed * 3.0;
                    uv = p*vec2(iResolution.x/iResolution.y,1.0);
                    uv *= cloudscale*3.0;
                    uv -= q - time;
                    weight = 0.4;
                    for (int i=0; i<7; i++){
                        c1 += abs(weight*noise( uv ));
                        uv = m*uv + time;
                        weight *= 0.6;
                    }
                    
                    c += c1;
                    
                    vec3 skycolour = mix(skycolour2, skycolour1, p.y);
                    vec3 cloudcolour = vec3(1.1, 1.1, 0.9) * clamp((clouddark + cloudlight*c), 0.0, 1.0);
                
                    f = cloudcover + cloudalpha*f*r;
                    
                    vec3 result = mix(skycolour, clamp(skytint * skycolour + cloudcolour, 0.0, 1.0), clamp(f + c, 0.0, 1.0));
        
                    gl_FragColor = vec4( result, 1.0 );
                    
                }
                `
    };

    const spherematerial = new ShaderMaterial({
      uniforms: shaderInfo.uniforms,
      vertexShader: shaderInfo.vs,
      fragmentShader: shaderInfo.fs,
      side: DoubleSide
    });

    const skyGeometry = new SphereGeometry(radius || 190000, 32, 32, 0, Math.PI, 0, Math.PI);

    const skyDynamic = new Mesh(skyGeometry, spherematerial);
    // skyDynamic.position.y = -30000;
    skyDynamic.position.set(...position);
    skyDynamic.rotation.set(...rotation);
    skyDynamic.rotation.x = -Math.PI * 0.5;
    skyDynamic.scale.z = 0.25;
    skyDynamic.name = 'skyDynamic';

    const update = () => {
      const etime = skyClock.getElapsedTime();
      spherematerial.uniforms.iTime.value = etime;
    };

    animationManager.regist(''.concat('dynamicSky', 'Update_').concat('123123'), update);

    return skyDynamic;
  }
}

export default SkyUtils;
