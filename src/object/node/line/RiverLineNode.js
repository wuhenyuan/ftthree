import { MeshLine } from 'three.meshline';
import { Mesh, Clock, Vector3, TextureLoader, PlaneGeometry } from 'three';
import { Water } from 'three/examples/jsm/objects/Water';
// import { WrapMapping } from '../../../enum';
import LineNode from '../LineNode';

const params = {
  texture: 512, // 反射分辨率
  alpha: 0.9, // 透明度
  sunColor: 0xfffbf5, // 太阳光颜色
  waterColor: 0x2294ff, // 水面颜色
  distortionScale: 20, // 波浪深度
  size: 1, // 波浪密度
  sunDirection: [0.8, 0.8, 0.8]
};

export default class RiverLineNode extends LineNode {
  static type = 'RiverLine';

  /**
   * @description 贴图道路流动线
   * @param {string} name - 图层名字
   * @param {number} speed - 流动速度
   * @param {number} width - 线宽度
   * @param {string} map - 贴图路径
   * @param {Array} path - 道路坐标数组
   * @param {number} opacity - 道路透明度
   * @param {...any} args
   * @param {number} repeat - 道路贴图重复次数
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isRiverLineNode = true;
    this._riverLine = null;
    this._style = {};
    this.textureLoader = new TextureLoader();
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }

  initMaterial(value) {
    const style = { ...params, ...value };
    const {
      texture, // 反射分辨率
      alpha, // 透明度
      sunColor, // 太阳光颜色
      waterColor, // 水面颜色
      distortionScale, // 波浪深度
      size, // 波浪密度
      // direction,
      sunDirection
    } = style;
    const geometry = new PlaneGeometry(0.001, 0.001);
    const sundirection = new Vector3(...sunDirection);
    const water = new Water(geometry, {
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      waterNormals: style.map,
      sunDirection: sundirection || new Vector3(0.8, 0.8, 0.8),
      sunColor: sunColor || 0xfffbf5,
      waterColor: waterColor || 0x0051b6,
      distortionScale: distortionScale || 2,
      // side: DoubleSide,
      fog: true
    });

    water.rotation.x = -Math.PI / 2;
    water.name = 'water';
    this.add(water);
    this.water = water;
    const { material } = water;
    material.linewidth = value.width;
    material.uniforms.alpha.value = alpha || 0.9;
    material.transparent = material.uniforms.alpha.value < 1.0;
    material.uniforms.size.value = size || 0.1;
    this.lineMaterial = material;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);
      const meshLine = new MeshLine();
      meshLine.setGeometry(super.getTemGeometry(value.path));
      this.line = new Mesh(meshLine.geometry, this.lineMaterial);
      this._lineGeometry = this.line.geometry;
      // this.lineMaterial.repeat.set(value.repeat, 1);
      this.line.clock = new Clock();
    }
  }
}
