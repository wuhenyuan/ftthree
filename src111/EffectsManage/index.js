/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 15:32:36
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-03 17:23:18
 */
import * as THREE from 'three';
import { GroundMirror } from '../Postprocessing/reflector';
import Marker from '../Entity/Point/marker';
import { bloom } from '../Postprocessing/bloom';
import PlaneWebm from '../Entity/Plane/planeWebm';
import { BiPlatformIcon } from '../Entity/Other';

export default class EffectsManage {
  constructor(viewer, opts) {
    this.options = { ...opts };
    this.layer = new THREE.Group();
    this.name = 'effect';
    this.viewer = viewer;
    this.list = [];
    this.viewer.scene.add(this.layer);
    this.initEffects(this.options.data);
  }

  initEffects(data) {
    data.map(item => {
      switch (item.type) {
        case 'reflector':
          this.addReflector(item.options);
          break;
        case 'sprites':
          this.addSprites(item.options);
          break;
        case 'css3d':
          break;
        case 'webm':
          this.addWebm(item.options);
          break;
        case 'icon':
          this.initBiPlatformIcon(item);
          break;
        default:
          break;
      }
      this.viewer.addEntityLayer(this.list, this.name);
      return item;
    });
  }

  addSprites(effectOpts) {
    const { path, position, name, scale, isBloom } = effectOpts;
    const marker = new Marker({
      name,
      path,
      scale: [...scale],
      position: [...position],
      click: entity => {
        console.log(entity);
      }
    });
    this.list.push(marker);
    if (isBloom) {
      bloom(this.viewer.scene, name);
    }
  }

  addReflector(effectOpts) {
    const { width, height, radius, position, opacity, quality } = effectOpts;
    const mirror = GroundMirror({
      width,
      height,
      radius,
      position,
      opacity,
      quality,
      scene: this.viewer.scene
    });
    this.layer.add(mirror);
  }

  addWebm(effectOpts) {
    const { position, faceCamera, size, url } = effectOpts;
    const webm = new PlaneWebm({
      position,
      faceCamera,
      size,
      url
    });
    this.list.push(webm);
  }

  // 初始化
  initBiPlatformIcon(option) {
    const icon = new BiPlatformIcon(this.viewer, option);
    this.viewer.addEntityLayer([icon.CSS3dBoard], `css3d_${option.name}`);
    // 初始化icon文字/内嵌图标等内容
    icon.initContent();
  }

  reloadEffects(data) {
    this.clearLayer();
    this.initEffects(data);
  }

  clearLayer() {
    // this.viewer.entities.map(entity => {
    //   this.viewer.removeEntityLayer(entity);
    //   return null;
    // });
    this.viewer.removeEntityLayer(this.name);
    this.layer.clear();
    this.viewer.entities = [];
  }
}
