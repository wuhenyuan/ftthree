import { MeshLine } from 'three.meshline';
import {
  Mesh,
  Clock,
  TextureLoader,
  Color,
  MeshStandardMaterial,
  Vector2
  // PlaneGeometry
} from 'three';
import LineNode from '../LineNode';

export default class SimpleRiverLineNode extends LineNode {
  static type = 'SimpleRiverLine';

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
    this.isSimpleRiverLineNode = true;
    this._simpleRiverLine = null;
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
    const { width, map, metalnessMap, roughnessMap, normalMap, waterColor, alpha } = value;
    // const geometry = new PlaneGeometry(0.001, 0.001);
    map.rotation = -Math.PI / 2;
    metalnessMap.rotation = -Math.PI / 2;
    roughnessMap.rotation = -Math.PI / 2;
    normalMap.rotation = -Math.PI / 2;
    const material = new MeshStandardMaterial({
      map,
      metalnessMap,
      metalness: 1,
      roughnessMap,
      roughness: 1,
      normalMap,
      normalScale: new Vector2(1, 1),
      color: new Color(waterColor || '#ffffff'),
      transparent: true,
      opacity: alpha
    });
    // const tempMesh = new Mesh(geometry, material);
    // this.add(tempMesh);
    this.lineMaterial = material;
    this.lineMaterial.lineWidth = width;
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
      this.line.clock = new Clock();
    }
  }
}
