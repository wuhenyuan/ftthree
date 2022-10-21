/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-16 19:11:15
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-21 11:21:58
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
  MeshBasicMaterial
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
}

export default SkyUtils;
