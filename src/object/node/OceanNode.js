import { TextureLoader, RepeatWrapping, PlaneGeometry, Vector3, DoubleSide } from 'three';
import { Water } from 'three/examples/jsm/objects/Water';
import BaseNode from './BaseNode';
// eslint-disable-next-line import/no-unresolved
import baseMap from '../../assets/texture/waterNormals.jpg';

export default class OceanNode extends BaseNode {
  static type = 'OceanNode';

  static isReady = false; //

  constructor() {
    super();
    this.isOceanNode = true;
  }

  create(opts) {
    const {
      texture, // 反射分辨率
      alpha, // 透明度
      sunColor, // 太阳光颜色
      waterColor, // 水面颜色
      distortionScale, // 波浪深度
      size, // 波浪密度
      direction,
      sunDirection
    } = opts;
    this.t = new TextureLoader().load(baseMap);
    this.t.wrapS = RepeatWrapping;
    this.t.wrapT = RepeatWrapping;
    const geometry = new PlaneGeometry(0.001, 0.001);
    const sundirection = new Vector3(...sunDirection);
    this.mesh = new Water(geometry, {
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      waterNormals: this.t,
      sunDirection: sundirection || new Vector3(0.8, 0.8, 0.8),
      sunColor: sunColor || 0xfffbf5,
      waterColor: waterColor || 0x0051b6,
      distortionScale: distortionScale || 2,
      side: DoubleSide,
      fog: true
    });
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.name = 'ocean';
    this.material = this.mesh.material;
    this.material.uniforms.alpha.value = alpha || 0.9;
    this.material.uniforms.size.value = size || 0.1;
    this.add(this.mesh);

    this.returnDir(direction);

    this._isReady = true; 
  }

  returnDir(value) {
    if (value === 1) {
      this.Dir = 1;
    } else if (value === 2) {
      this.Dir = -1;
    } else if (value === 3) {
      this.Dir = -1;
    } else {
      this.Dir = 1;
    }
  }
}
