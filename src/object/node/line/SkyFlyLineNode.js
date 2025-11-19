import {
  Mesh,
  PlaneGeometry,
  DoubleSide,
  AdditiveBlending,
  MeshBasicMaterial,
  RepeatWrapping,
  Group,
  TextureLoader
} from 'three';
import BaseNode from '../BaseNode';
import skyFlyLine from '../../../assets/texture/skyFlyLine.png';

export default class SkyFlyLineNode extends BaseNode {
  static type = 'SkyFlyLine';

  /**
   * @description 上升飞线
   * @param {object} options - 飞线参数
   * @param {number} options.bounds - 飞线随机范围
   * @param {number} options.count - 单条飞线内的个数(speed)
   * @param {number} options.lineNum -随机飞线数量
   * @param {number} options.scale - 飞线大小
   * @param {number} options.height - 动画到达最高的高度
   * @param {Array} options.center - 整个飞线数组的中心坐标
   * @param {string} options.imgurl - 贴图相对路径
   */

  constructor(options) {
    const baseOpt = {
      type: 'skyFlyLine',
      bounds: [-6000, -6000, 6000, 6000],
      imgurl: skyFlyLine,
      count: 2,
      lineNum: 8000,
      scale: 5,
      height: 0,
      center: [0, 0, 0]
    };
    const curOpt = { ...baseOpt, ...options };
    super(curOpt);
    this.isSpaceEffectNode = true; // 标识
    this._imgUrl = curOpt.imgurl;
    this._entities = [];
    this._numMap = [];
  }

  get entities() {
    return this._entities;
  }

  set entities(value) {
    this._entities = value;
  }

  get lineGroup() {
    return this._lineGroup;
  }

  set lineGroup(value) {
    this._lineGroup = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get app() {
    return this._app;
  }

  set app(value) {
    this._app = value;
  }

  get bounds() {
    return this._bounds;
  }

  set bounds(value) {
    this._bounds = value;
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
  }

  get lineNum() {
    return this._lineNum;
  }

  set lineNum(value) {
    this._lineNum = value;
  }

  get numMap() {
    return this._numMap;
  }

  set numMap(value) {
    this._numMap = value;
  }

  get lineScale() {
    return this._lineScale;
  }

  set lineScale(value) {
    this._lineScale = value;
  }

  get lineHeight() {
    return this._lineHeight;
  }

  set lineHeight(value) {
    this._lineHeight = value;
  }

  get center() {
    return this._center;
  }

  set center(value) {
    this._center = value;
  }

  get imgUrl() {
    return this._imgUrl;
  }

  set imgUrl(value) {
    this._imgUrl = value || '';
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

  setNumMap(i) {
    this.numMap[i] = new TextureLoader().load(this.imgUrl);
    this.numMap[i].wrapS = RepeatWrapping;
    this.numMap[i].wrapT = RepeatWrapping;
    this.numMap[i].repeat.set(1, this.count);
  }

  getMaterial(index) {
    this.setNumMap(index);
    const material = new MeshBasicMaterial({
      map: this.numMap[index],
      transparent: true,
      depthTest: false,
      blending: AdditiveBlending,
      side: DoubleSide
    });
    return material;
  }

  createLineGroup(data) {
    const { bounds, count, lineNum, scale, height, imgurl, center } = data;
    this.bounds = bounds;
    this.count = count;
    this.lineNum = lineNum;
    this.lineScale = scale;
    this.lineHeight = height;
    this.imgUrl = imgurl;
    this.center = center ?? [-800, 0, -800];
    this.numMap = new Array(this.lineNum);
    const lineGroup = new Group();
    for (let i = 0; i < this.lineNum; i++) {
      const geometry = new PlaneGeometry(1, 128 * this.count);
      const material = this.getMaterial(i);
      const [x1, y1, x2, y2] = this.bounds;
      const positionx = this.randomNum(x1, x2, 6);
      const positionz = this.randomNum(y1, y2, 6);
      const mesh = new Mesh(geometry, material);
      // mesh.rotation.set(-Math.PI / 2, -Math.PI / 2, -Math.PI / 2);
      mesh.position.set(positionx, this.lineHeight + 64 * this.count * this.lineScale, positionz); // 相机y轴
      mesh.scale.set(this.lineScale, this.lineScale, this.lineScale);
      // 不能被云覆盖
      mesh.renderOrder = 9999;
      mesh.layers.enable(1);
      lineGroup.add(mesh);
    }
    lineGroup.position.set(...this.center);
    return lineGroup;
  }

  randomNum(minNum, maxNum, decimalNum) {
    // 获取指定范围内的随机数, decimalNum指小数保留多少位
    let max = 0;
    let min = 0;
    if (minNum <= maxNum) {
      min = minNum;
      max = maxNum;
    } else {
      min = maxNum;
      max = minNum;
    }
    switch (arguments.length) {
      case 1:
        return Math.floor(Math.random() * (max + 1));
      case 2:
        return Math.floor(Math.random() * (max - min + 1) + min);
      case 3:
        return Number((Math.random() * (max - min) + min).toFixed(decimalNum));
      default:
        return Math.random();
    }
  }

  update(data) {
    // dispose
    this.entities.pop();
    this.app.disposeMesh(this.lineGroup);
    this.remove(this.lineGroup);
    this.lineGroup = null;
    this.numMap = null;
    // create
    if (data) {
      const lineGroup = this.createLineGroup(data);
      this.entities.push(lineGroup);
      this.lineGroup = lineGroup;
      this.visible = data.visible ?? true;
    }
  }
}
