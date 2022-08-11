/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 16:26:29
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-11 11:03:34
 */
import * as THREE from 'three';

export default class SkyBox {
  constructor(opts) {
    this.options = { ...opts };
    this.scene = this.options.scene;
    this.initSkyBox();
  }

  initSkyBox() {
    const { radius, texture, startPolarAngle, polarAngle, color } = this.options.data;
    const l = new THREE.TextureLoader().load(texture);
    l.wrapS = THREE.RepeatWrapping;
    l.wrapT = THREE.RepeatWrapping;
    const geometry = new THREE.SphereBufferGeometry(
      radius,
      64,
      64,
      0,
      2 * Math.PI,
      startPolarAngle,
      polarAngle
    );
    const c = {
      map: { type: 't', value: l },
      color: { type: 'c', value: new THREE.Color(color) }
    };
    const material = new THREE.ShaderMaterial({
      uniforms: c,
      vertexShader:
        'precision lowp float;\r\nprecision lowp int;\r\n\r\nvarying vec2 vUv;\r\nvoid main() {\r\n  vUv = uv;\r\n  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\r\n}\r\n',
      fragmentShader:
        'precision lowp float;\r\nprecision lowp int;\r\n\r\nvarying vec2 vUv;\r\nuniform sampler2D map;\r\nuniform vec3 color;\r\nvoid main() {\r\n  gl_FragColor = texture2D(map, vUv);\r\n  gl_FragColor.rgb *= color;\r\n}\r\n',
      side: THREE.BackSide,
      transparent: false
    });
    const skySphereBox = new THREE.Mesh(geometry, material);
    skySphereBox.name = 'sphereSkyBox';
    this.scene.add(skySphereBox);
  }

  reload({ radius, startPolarAngle, polarAngle, isUpdate, texture, position }) {
    const skyBox = this.scene.getObjectByName('sphereSkyBox');
    skyBox.geometry = new THREE.SphereBufferGeometry(
      radius,
      64,
      64,
      0,
      2 * Math.PI,
      startPolarAngle,
      polarAngle
    );
    if (isUpdate) {
      const l = new THREE.TextureLoader().load(texture);
      l.wrapS = THREE.RepeatWrapping;
      l.wrapT = THREE.RepeatWrapping;
      skyBox.material.uniforms.map.value = l;
      skyBox.position.set(position.x, position.y, position.z);
      skyBox.rotation.set(...this.rotation);
    }
  }
}
