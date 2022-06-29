/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-10-18 18:06:14
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-29 16:46:22
 */
import { PlaneGeometry, VideoTexture, MeshBasicMaterial, Mesh, AdditiveBlending } from 'three';
import Entity from '../entity';
import { extend } from '../../Util/common';

class Plane4Webm extends Entity {
  constructor(options) {
    const baseOpt = {
      size: [0, 0],
      url: null,
      faceCamera: 0,
      name: 'plane4Webm'
    };
    const curOpt = { ...baseOpt, ...options };
    const id = Number(Math.random().toString().substr(2, 0) + Date.now()).toString(36);
    super(id, curOpt);
    extend(this, curOpt);

    this.addPropertyListener('size', this.sizeChange.bind(this));
    this.addEventListener('entity_add', () => {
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
    this.name += this.createUuid();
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
    const geometry = new PlaneGeometry(this.size[0], this.size[1]);
    const texture = new VideoTexture(video);
    const material = new MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 1,
      blending: AdditiveBlending
    });
    const mesh = new Mesh(geometry, material);
    mesh.name = this.name;
    mesh.visible = this.show;
    mesh.position.set(this.position.x, this.position.y, this.position.z);
    mesh.renderOrder = this.renderOrder;
    mesh.layers.set(this.layers);
    mesh.parentNode = this;
    mesh.click = this.click;
    mesh.hover = this.hover;
    this.entities.push(mesh);
    this.entityIds.push(mesh.uuid);
    this.viewer.scene.add(mesh);
  }

  update() {
    if (this.faceCamera) {
      this.entities[0].quaternion.copy(this.viewer.camera.quaternion);
    }
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
  }
}

export default Plane4Webm;
