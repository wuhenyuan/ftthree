/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-16 15:27:53
 * @FilePath: \ftthree\src\Entity\Polygon\water.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { TextureLoader, Vector2, PlaneGeometry } from 'three';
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
    // 添加河流材质
    const textureLoader = new TextureLoader();
    const geometry = new PlaneGeometry(0.1, 0.1);
    const water = new Water(geometry, {
      color: opts.color || '#1D282C',
      scale: opts.scale || 1,
      flowDirection: new Vector2(1, 0),
      textureWidth: opts.texture || 1024,
      textureHeight: opts.texture || 1024,
      flowSpeed: opts.speed || 3,
      normalMap0: textureLoader.load(waterNormal1),
      normalMap1: textureLoader.load(waterNormal2),
      // flowMap: textureLoader.load(flowImg),
      isSky: opts.isSky,
      refractionMap: opts.isSky ? textureLoader.load(refractionImg) : null
    });
    this.material = water.material;

    /**
     * @description 改变水流速度
     * @param {number} speed - 水流速
     */
    River.speed = speed => {
      water.flowSpeed = speed;
    };

    /**
     * @description 改变水流方向0,1,2，3
     * @param {number} dir - 水流方向
     */
    River.direction = dir => {
      console.log('dir', dir);
      switch (dir) {
        case '0':
          water.material.uniforms.flowDirection.value.set(1, 0);
          break;
        case '1':
          water.material.uniforms.flowDirection.value.set(0, 1);
          break;
        case '2':
          water.material.uniforms.flowDirection.value.set(-1, 0);
          break;
        case '3':
          water.material.uniforms.flowDirection.value.set(0, -1);
          break;
        default:
          break;
      }
      water.material.uniforms.flowDirection.value.normalize();
    };

    /**
     * @description 改变水流密度
     * @param {number} density - 水流密度
     */
    River.density = density => {
      water.material.uniforms.config.value.w = density;
    };

    /**
     * @description 改变水流透明度
     * @param opacity
     * @param {number} opacity- - 透明度
     */
    River.opacity = opacity => {
      water.material.uniforms.reflectivity.value = opacity;
    };

    /**
     * @description 改变水流颜色
     * @param {string} color -颜色
     */
    River.color = color => {
      water.material.uniforms.color.value.set(color);
    };

    /**
     * @description 销毁
     */
    River.destroy = () => {
      viewer.scene.remove(this.water);
      water.geometry.dispose();
      water.material.dispose();
    };

    River.direction(opts.direction);
    water.rotation.x = -Math.PI / 2;
    water.material.uniforms.reflectivity.value = opts.opacity || 0.9;
    water.material.uniforms.config.value.w = opts.scale || 10;
    water.renderOrder = -1;
    water.name = 'river';
    viewer.scene.add(water);
  }
}

export default River;
