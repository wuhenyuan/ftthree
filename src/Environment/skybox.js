/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-05-27 16:26:29
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-12-16 17:04:26
 */
import {
  TextureLoader,
  RepeatWrapping,
  SphereBufferGeometry,
  MeshBasicMaterial,
  Mesh,
  DoubleSide
} from 'three';

export default class SkyBox {
  constructor(opts) {
    this.options = { ...opts };
    this.group = this.options.group;
    this.initSkyBox();
  }

  initSkyBox() {
    const { isVisible = true, radius, texture, position, rotation } = this.options.data;
    const loader = new TextureLoader();
    loader.load(texture, l => {
      const map = l;
      map.wrapS = RepeatWrapping;
      map.wrapT = RepeatWrapping;
      const geometry = new SphereBufferGeometry(radius, 64, 64, 0, 2 * Math.PI, 0, Math.PI);
      // const c = {
      //   map: { type: 't', value: l },
      //   color: { type: 'c', value: new Color(color) }
      // };
      // const material = new ShaderMaterial({
      //   uniforms: c,
      //   vertexShader:
      //     'precision lowp float;\r\nprecision lowp int;\r\n\r\nvarying vec2 vUv;\r\nvoid main() {\r\n  vUv = uv;\r\n  gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );\r\n}\r\n',
      //   fragmentShader:
      //     'precision lowp float;\r\nprecision lowp int;\r\n\r\nvarying vec2 vUv;\r\nuniform sampler2D map;\r\nuniform vec3 color;\r\nvoid main() {\r\n  gl_FragColor = texture2D(map, vUv);\r\n  gl_FragColor.rgb *= color;\r\n}\r\n',
      //   side: BackSide,
      //   transparent: false
      // });
      const material = new MeshBasicMaterial({
        map,
        side: DoubleSide,
        fog: false
      });
      const skySphereBox = new Mesh(geometry, material);
      skySphereBox.name = 'sphereSkyBox';
      skySphereBox.position.set(...position);
      skySphereBox.rotation.set(...rotation);
      skySphereBox.visible = isVisible;
      this.group.add(skySphereBox);
    });
  }

  reload({ isVisible, radius, isUpdate, texture, position, rotation }) {
    const skyBox = this.group.getObjectByName('sphereSkyBox');
    skyBox.geometry = new SphereBufferGeometry(radius, 64, 64, 0, 2 * Math.PI, 0, Math.PI);
    if (isUpdate) {
      new TextureLoader().load(texture, l => {
        const map = l;
        map.needsUpdate = true;
        map.wrapS = RepeatWrapping;
        map.wrapT = RepeatWrapping;
        skyBox.material.map.value = l;
        skyBox.visible = isVisible;
        skyBox.position.set(...position);
        skyBox.rotation.set(...rotation);
      });
    }
  }
}
