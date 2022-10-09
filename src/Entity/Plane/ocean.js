/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-10-08 16:22:31
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { TextureLoader, RepeatWrapping, PlaneGeometry, Vector3 } from 'three';
import { Water } from 'three/examples/jsm/objects/Water';
import baseMap from '../../assets/texture/waternormals.jpg';

/**
 * @description 海洋材质
 * @param {Viewer}viewer - viewer对象
 * @param {object} opts -动态水面参数设置
 * @param {number} opts.texture -反射分辨率
 * @param {number} opts.alpha -透明度
 * @param {string} opts.sunColor -太阳光颜色
 * @param {string} opts.waterColor -水面颜色
 * @param {number} opts.distortionScale -波浪深度
 * @param {number} opts.size -波浪密度
 * @param {number} opts.highly -水面高度
 * @param {number} opts.flowing -水流方向及速度
 * @param {fthree.BufferGeometry} opts.geometry -几何对象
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
      size // 波浪密度
      // encoding, // 是否开启RGB模式（如开启gamma，则需true。否则false。开启后期通道需设置为false）
      // highly // 水面高度
      // geometry
    } = opts;

    this.t = new TextureLoader().load(baseMap);
    this.t.wrapS = RepeatWrapping;
    this.t.wrapT = RepeatWrapping;
    const geometry = new PlaneGeometry(0.001, 0.001);
    this.mesh = new Water(geometry, {
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      waterNormals: this.t,
      sunDirection: new Vector3(),
      sunColor: sunColor || 0xfffbf5,
      waterColor: waterColor || 0x2294ff,
      distortionScale: distortionScale || 2
    });
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.name = 'ocean';
    this.material = this.mesh.material;
    this.material.uniforms.alpha.value = alpha || 1;
    this.material.uniforms.size.value = size || 0.1;
    this.viewer.scene.add(this.mesh);
    // this.mesh.visible = false;
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  update() {
    if (this.material) {
      this.material.uniforms.time.value += this.flowing / 60;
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