/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-14 11:21:38
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { TextureLoader, Vector2, PlaneGeometry, Clock } from 'three';
import { Water } from 'three/examples/jsm/objects/Water2';
import refractionImg from '../../assets/texture/river/refraction.jpg';
import waterNormal1 from '../../assets/texture/river/Water_1_M_Normal.jpg';
import waterNormal2 from '../../assets/texture/river/Water_2_M_Normal.jpg';

/**
 * @description 河流
 * @param {object} opts - 动态河流参数设置
 * @param {string} opts.texture - 反射分辨率
 * @param {string} opts.color - 河流颜色
 * @param {number} opts.direction - 河流方向
 * @param {number} opts.speed - 河流速度
 * @param {number} opts.opacity - 河流透明度
 * @param {number} opts.isSky - 是否反射天空图
 */
class River {
  constructor(viewer, opts) {
    this.name = 'river';
    this.viewer = viewer;
    this.water = null;
    this.material = null;
    this.clock = new Clock();
    // const curOpt = { ...defaultOpt, ...opts };
    Object.assign(this, opts);
    this.add();
  }

  add() {
    const { texture, speed, isSky, color, scale, direction, opacity } = this;
    this.id = this.createUuid();
    const textureLoader = new TextureLoader();
    const geometry = new PlaneGeometry(0.1, 0.1);
    const water = new Water(geometry, {
      color: color || '#1D282C',
      scale: scale || 1,
      flowDirection: new Vector2(1, 0),
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      flowSpeed: speed * 0.002 || 0.03,
      normalMap0: textureLoader.load(waterNormal1),
      normalMap1: textureLoader.load(waterNormal2),
      // flowMap: textureLoader.load(flowImg),
      isSky,
      refractionMap: isSky ? textureLoader.load(refractionImg) : null
    });
    water.rotation.x = -Math.PI / 2;
    this.water = water;
    this.material = this.water.material;
    this.material.uniforms.reflectivity.value = opacity || 0.9;
    this.material.uniforms.config.value.w = scale || 10;
    this.setDirection(direction);
    water.name = this.name;
    this.viewer.scene.add(water);
  }

  /**
   * @description 改变水流方向0,1,2，3
   * @param {number} value - 水流方向
   */
  setDirection(value) {
    if (value === 1) {
      this.water.material.uniforms.flowDirection.value.set(0, 1);
    } else if (value === 2) {
      this.water.material.uniforms.flowDirection.value.set(-1, 0);
    } else if (value === 3) {
      this.water.material.uniforms.flowDirection.value.set(0, -1);
    } else {
      this.water.material.uniforms.flowDirection.value.set(1, 0);
    }
    this.water.material.uniforms.flowDirection.value.normalize();
  }

  /**
   * @description 改变水流速度
   * @param {number} value - 水流速
   */
  changeSpeed(value) {
    this.water.flowSpeed = value * 0.002;
  }

  /**
   * @description 改变水流密度
   * @param {number} value - 水流密度
   */
  changeDensity(value) {
    this.water.material.uniforms.config.value.w = value;
  }

  /**
   * @description 改变水流颜色
   * @param {number} value - 水流颜色
   */
  changeColor(value) {
    this.water.material.uniforms.color.value.set(value);
  }

  /**
   * @description 改变水流透明度
   * @param {number} value - 透明度
   */
  changeOpacity(value) {
    this.water.material.uniforms.reflectivity.value = value;
  }

  /**
   * @description 销毁
   */
  remove() {
    this.viewer.scene.remove(this.water);
    this.water = null;
    this.material = null;
    this.water.geometry.dispose();
    this.water.material.dispose();
  }

  createUuid() {
    const S4 = () => {
      return ((1 + Math.random()) * 0x10000 || 0).toString(16).substring(1);
    };
    return `${S4() + S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
  }
}

export default River;
