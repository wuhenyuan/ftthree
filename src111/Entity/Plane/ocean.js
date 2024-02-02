/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-12-23 16:51:27
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { TextureLoader, RepeatWrapping, PlaneGeometry, Vector3, DoubleSide } from 'three';
import { Water } from 'three/examples/jsm/objects/Water';
import baseMap from '../../assets/texture/waternormals.jpg';

/**
 * @description 海洋材质
 * @param {Viewer}viewer - viewer对象
 * @param {object} opts -动态水面参数设置
 * @param {number} opts.texture -反射分辨率
 * @param {Array} opts.sunDirection -太阳光方位
 * @param {number} opts.alpha -透明度
 * @param {string} opts.sunColor -太阳光颜色
 * @param {string} opts.waterColor -水面颜色
 * @param {number} opts.distortionScale -波浪深度
 * @param {number} opts.size -波浪密度
 * @param {number} opts.flowSpeed -水流速度
 * @param {number} opts.direction -水流方向
 */
class Ocean {
  constructor(viewer, opts) {
    Object.assign(this, opts);
    this.name = 'ocean';
    this.material = null;
    this.viewer = viewer;
    this.mesh = null;
    this.add(opts);
  }

  add(opts) {
    this.id = this.createUuid();
    const {
      texture, // 反射分辨率
      alpha, // 透明度
      sunColor, // 太阳光颜色
      waterColor, // 水面颜色
      distortionScale, // 波浪深度
      size, // 波浪密度
      direction,
      sunDirection
    } = opts;
    this.t = new TextureLoader().load(baseMap);
    this.t.wrapS = RepeatWrapping;
    this.t.wrapT = RepeatWrapping;
    const geometry = new PlaneGeometry(0.001, 0.001);
    const sundirection = new Vector3(...sunDirection);
    this.mesh = new Water(geometry, {
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      waterNormals: this.t,
      sunDirection: sundirection || new Vector3(0.8, 0.8, 0.8),
      sunColor: sunColor || 0xfffbf5,
      waterColor: waterColor || 0x0051b6,
      distortionScale: distortionScale || 2,
      side: DoubleSide,
      fog: true
    });
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.name = 'ocean';
    this.material = this.mesh.material;
    this.material.uniforms.alpha.value = alpha || 0.9;
    this.material.uniforms.size.value = size || 0.1;
    this.viewer.scene.add(this.mesh);
    this.returnDir(direction);
    // this.mesh.visible = false;
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  returnDir(value) {
    if (value === 1) {
      this.Dir = 1;
    } else if (value === 2) {
      this.Dir = -1;
    } else if (value === 3) {
      this.Dir = -1;
    } else {
      this.Dir = 1;
    }
  }

  update() {
    if (this.material) {
      this.material.uniforms.time.value += this.flowSpeed * this.Dir * 0.0005;
    }
  }

  /**
   * @description 海洋对象释放
   */
  remove() {
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
    this.viewer.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.t.dispose();
  }

  createUuid() {
    const S4 = () => {
      return ((1 + Math.random()) * 0x10000 || 0).toString(16).substring(1);
    };
    return `${S4() + S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
  }
}

export default Ocean;
