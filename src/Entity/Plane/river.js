/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-05-23 17:25:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-03-23 18:02:41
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
 * @param {string} opts.name - 河流名称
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
    const normalMap0 = textureLoader.load(waterNormal1);
    const normalMap1 = textureLoader.load(waterNormal2);
    const water = new Water(geometry, {
      color: opts.color || '#1D282C',
      scale: opts.scale || 1,
      flowDirection: new Vector2(1, 0),
      textureWidth: opts.texture || 1024,
      textureHeight: opts.texture || 1024,
      flowSpeed: opts.speed || 3,
      normalMap0,
      normalMap1,
      // flowMap: textureLoader.load(flowImg),
      isSky: opts.isSky,
      refractionMap: opts.isSky ? textureLoader.load(refractionImg) : null
    });

    const clock = new Clock();

    // this.material = water.material;

    const createUuid = () => {
      const S4 = () => {
        return ((1 + Math.random()) * 0x10000 || 0).toString(16).substring(1);
      };
      return `${S4() + S4()}-${S4()}-${S4()}-${S4()}-${S4()}${S4()}${S4()}`;
    };

    /**
     * @description 改变水流速度
     * @param river
     * @param {number} speed - 水流速
     */
    River.speed = (river, speed) => {
      const water1 = river;
      water1.flowSpeed = speed;
    };

    /**
     * @description 改变水流方向0,1,2，3
     * @param river
     * @param {number} dir - 水流方向
     */
    River.direction = (river, dir) => {
      const water1 = river;
      switch (dir) {
        case '0':
          water1.material.uniforms.flowDirection.value.set(1, 0);
          break;
        case '1':
          water1.material.uniforms.flowDirection.value.set(0, 1);
          break;
        case '2':
          water1.material.uniforms.flowDirection.value.set(-1, 0);
          break;
        case '3':
          water1.material.uniforms.flowDirection.value.set(0, -1);
          break;
        default:
          break;
      }
      water1.material.uniforms.flowDirection.value.normalize();
    };

    /**
     * @description 改变水流密度
     * @param river
     * @param {number} density - 水流密度
     */
    River.density = (river, density) => {
      const water1 = river;
      water1.material.uniforms.config.value.w = density;
    };

    /**
     * @description 改变水流透明度
     * @param river
     * @param opacity
     * @param {number} opacity- - 透明度
     */
    River.opacity = (river, opacity) => {
      const water1 = river;
      water1.material.uniforms.reflectivity.value = opacity;
    };

    /**
     * @description 改变水流颜色
     * @param river
     * @param {string} color -颜色
     */
    River.color = (river, color) => {
      const water1 = river;
      water1.material.uniforms.color.value.set(color);
    };

    const updateFlow = () => {
      const delta = clock.getDelta();
      const { config } = this.material.uniforms;
      config.value.x += water.flowSpeed * delta; // flowMapOffset0
      config.value.y = config.value.x + water.halfCycle; // flowMapOffset1

      if (config.value.x >= water.cycle) {
        config.value.x = 0;
        config.value.y = water.halfCycle;
      } else if (config.value.y >= water.cycle) {
        // eslint-disable-next-line operator-assignment
        config.value.y = config.value.y - water.cycle;
      }
    };

    const id = createUuid();

    /**
     * @param river
     * @description 销毁
     */
    River.destroy = river => {
      const water1 = river;
      viewer.scene.remove(water1);
      water1.geometry.dispose();
      water1.material.dispose();
    };

    River.direction(water, opts.direction);
    water.rotation.x = -Math.PI / 2;
    water.material.uniforms.reflectivity.value = opts.opacity || 0.9;
    water.material.uniforms.config.value.w = opts.scale || 10;
    water.renderOrder = -1;

    water.name = opts.name + id;
    viewer.scene.add(water);
    viewer.animationManager.regist(
      ''.concat(opts.name, 'Update_').concat(id),
      updateFlow.bind(this)
    );

    return water;
  }
}

export default River;
