/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-09-07 11:52:43
 * @LastEditors: xjh
 * @LastEditTime: 2022-09-16 18:00:48
 */
import * as THREE from 'three';
import logoPng from '../../test/assets/img/logo/frontop-01.png';

const views = [
  {
    left: 0,
    bottom: 0,
    width: 1.0,
    height: 1.0
  },
  {
    left: 0,
    bottom: 0,
    width: 0.288 * 0.25,
    height: 0.128 * 0.25,
    background: new THREE.Color(0.7, 0.5, 0.5),
    eye: [0, 0, 120],
    up: [0, 1, 0]
  }
];

class MixinsLogo {
  constructor(sceneObj, options) {
    this.sceneObj = sceneObj;
    this.scene = null;
    this.camera = null;
    this.options = { ...options };
    this.createLogo();
  }

  createLogo() {
    const texture1 = new THREE.TextureLoader().load(logoPng);
    // texture1.wrapS = texture1.wrapT = THREE.RepeatWrapping;
    texture1.anisotropy = 2;
    texture1.repeat.set(1, 1);
    texture1.needsUpdate = true;

    this.scene = new THREE.Scene();
    this.scene.background = texture1;

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 10000);
    this.camera.position.fromArray(views[1].eye);
    this.camera.up.fromArray(views[1].up);
  }

  render() {
    for (let i = 0; i < views.length; i++) {
      const view = views[i];
      const left = Math.floor(window.innerWidth * view.left);
      const bottom = Math.floor(window.innerHeight * view.bottom);
      const width = Math.floor(window.innerWidth * view.width);
      const height = Math.floor(window.innerHeight * view.height);
      this.sceneObj.renderer.setViewport(left, bottom, width, height);
      this.sceneObj.renderer.setScissor(left, bottom, width, height);
      this.sceneObj.renderer.setScissorTest(true);
      if (i === 0) this.sceneObj.renderer.render(this.sceneObj.scene, this.sceneObj.camera);
      if (i === 1) this.sceneObj.renderer.render(this.scene, this.camera);
    }
  }
}

export default MixinsLogo;
