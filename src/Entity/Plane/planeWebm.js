/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-10-18 18:06:14
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-23 19:39:02
 */
import {
  PlaneGeometry,
  VideoTexture,
  MeshBasicMaterial,
  Mesh,
  AdditiveBlending,
  LinearFilter,
  RGBAFormat
} from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class PlaneWebm extends Entity {
  /**
   * @description 平面视频纹理
   * @param {*} options
   * @param {Array} options.position - 坐标
   * @param {number} options.faceCamera - 是否永远面向相机
   * @param {Array} options.size - 平面视频纹理宽高
   * @param {Array} options.rotation - 平面纹理的旋转坐标
   * @param {string} options.url - webm路径
   */
  constructor(options) {
    const baseOpt = {
      size: [0, 0],
      url: null,
      faceCamera: 0,
      rotation: [-Math.PI / 2, 0, 0],
      name: 'plane4Webm',
      position: [0, 0, 0]
    };
    const curOpt = { ...baseOpt, ...options };
    const id = Number(Math.random().toString().substr(2, 0) + Date.now()).toString(36);
    super(id, curOpt);
    extend(this, curOpt);

    this.addPropertyListener('size', this.sizeChange.bind(this));
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  sizeChange() {
    if (this.entities.length > 0) {
      for (let e = 0, t = this.entities.length; e < t; e++) {
        this.entities[e].geometry.dispose();
        this.entities[e].geometry = new PlaneGeometry(this.size[0], this.size[1]);
      }
    }
  }

  add() {
    this.id = this.createUuid();
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
    this.createEntity();
  }

  createEntity() {
    const video = document.createElement('video');
    video.style.pointerEvents = 'none';
    video.crossOrigin = 'anonymous';
    video.src = this.url;
    video.autoplay = 'autoplay'; // 要设置播放
    video.loop = 'loop';
    video.muted = 'muted';
    video.play();
    const geometry = new PlaneGeometry(...this.size);
    const texture = new VideoTexture(video);
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.format = RGBAFormat;
    const material = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 1,
      blending: AdditiveBlending
    });
    const mesh = new Mesh(geometry, material);
    mesh.name = this.name;
    mesh.visible = this.show;
    mesh.position.set(...this.position);
    mesh.rotation.set(...this.rotation);
    mesh.renderOrder = this.renderOrder;
    mesh.layers.set(this.layers);
    mesh.parentNode = this;
    mesh.click = this.click;
    mesh.hover = this.hover;
    this.entities.push(mesh);
    this.entityIds.push(mesh.uuid);
    this.group.add(mesh);
  }

  update() {
    if (this.faceCamera) {
      this.entities[0].quaternion.copy(this.viewer.camera.quaternion);
    }
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.group.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default PlaneWebm;
