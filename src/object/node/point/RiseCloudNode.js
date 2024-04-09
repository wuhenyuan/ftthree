import {
  SpriteMaterial,
  Sprite,
  Color,
  TextureLoader,
} from 'three';
import BaseNode from '../BaseNode';
import lightSpot from '../../../assets/texture/lightSpot.png'

export default class RiseCloudNode extends BaseNode {
  static type = 'RiseCloud';

  /**
   * @description 上升粒子
   * @param {object} options - 参数
   * @param {string} options.name - 图层名称
   * @param {Array} options.position - 粒子组坐标
   * @param {number} options.count - 粒子数量
   * @param {Array} options.bounds - 粒子范围
   * @param {number} options.maxHeight - 粒子上升的最高高度
   * @param {number} options.height - 粒子最初高度
   * @param {number} options.scale - 粒子比例大小
   * @param {number} options.speed - 粒子上升速度
   * @param {string} options.url - 粒子图片路径
   * @param {string} options.color - 粒子颜色
   */
  
  constructor(options) {
    const baseOpt = {
      name: 'riseCloud',
      position: [0, 0, 0],
      count: 400,
      bounds: [-200, -200, 200, 200],
      maxHeight: 100,
      height: 0,
      scale: 0.5,
      speed: 10,
      // 默认的图片路径
      url: lightSpot,
      renderOrder: 1,
      color: 'rgba(43, 76, 145, 1)'
    };
    const curOpt = {...baseOpt, ...options};
    super(curOpt);
    this.isEntityNode = true; // 标识
    this.url = curOpt.url;
  }

  get activeCamera() {
    return this._activeCamera;
  }

  set activeCamera(value) {
    this._activeCamera = value;
  }

  get dirUrl() {
    return this._dirUrl;
  }

  set dirUrl(value) {
    this._dirUrl = value;
  }

  get texture() {
    return this._texture;
  }

  set texture(value) {
    this._texture = value;
  }

  get size() {
    return this._size;
  }

  set size(value) {
    this._size = value;
  }

  get appearance() {
    return this._appearance;
  }

  set appearance(value) {
    this._appearance = value;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
  }

  get bloom() {
    return this._bloom;
  }

  set bloom(value) {
    this._bloom = value;
  }

  get isBloom() {
    return this._isBloom;
  }

  set isBloom(value) {
    this._isBloom = value;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;
    if(value) {
      this.size = value.size;
      this.appearance =  value.appearance;
      this.speed =  value.speed;
      this.bloom =  value.bloom;
      this.isBloom =  value.isBloom;
    }
  }

  get focus() {
    return this._focus;
  }

  set focus(value) {
    this._focus = value;
  }

  get material() {
    return this._material;
  }

  set material(value) {
    this._material = value;
  }

  get geometry() {
    return this._geometry;
  }

  set geometry(value) {
    this._geometry = value;
  }

  get basicPoint() {
    return this._basicPoint;
  }

  set basicPoint(value) {
    this._basicPoint = value;
  }

  get coord() {
    return this._coord;
  }

  set coord(value) {
    this._coord = value;
  }

  get list() {
    return this._list;
  }

  set list(value) {
    this._list = value;
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
  }

  set basic(value) {
    this._basic = value;
    if(value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get basic() {
    return this._basic;
  }

  // 上升粒子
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
    if(value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get color() {
    return this._color;
  }

  set color(value) {
    this._color = value;
    if(value &&
      typeof this._color !== 'string' &&
      JSON.stringify(this._color).includes('{')
    ) {
        const keys = Object.keys(this._color);
        this.colorobjs = {};
        keys.forEach(key => {
          this.colorobjs[`${key}`] = new Color(this._color[key]);
        });
        if (!this.colorobjs['0']) {
          this.colorobjs['0'] = new Color('rgba(0, 0, 255, 1)');
          this._color['0'] = 'rgba(0, 0, 255, 1)';
        }
        if (!this.colorobjs['1']) {
          this.colorobjs['1'] = new Color('rgba(255, 0, 0, 1)');
          this._color['1'] = 'rgba(255, 0, 0, 1)';
        }
    }
  }

  get bounds() {
    return this._bounds;
  }

  set bounds(value) {
    this._bounds = value;
  }

  get height() {
    return this._height;
  }

  set height(value) {
    this._height = value;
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


  handleColor(){

  }
  
  getSpriteMaterial() {
    const texture = new TextureLoader().load(this.url);
    return new SpriteMaterial({
      map: texture,
      color: this.setColorByTime(0),
      fog: false
    });
  }

  resetPosition(sprite) {
    const [x1, y1, x2, y2] = this.bounds;
    const positionx = this.randomNum(x1, x2, 6);
    const positiony = this.randomNum(y1, y2, 6);
    sprite.position.set(positionx, this.height, positiony);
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

  setColorByTime(value) {
    const backupcolor = this.color.isColor ? this.color : new Color(this.color);
    if (typeof this.color === 'string' || !JSON.stringify(this.color).includes('{')) {
      return backupcolor;
    }
    let resultColor = null;
    const numkeys = Object.keys(this.color);
    numkeys.sort((a, b) => {
      return parseFloat(a) - parseFloat(b);
    });
    // eslint-disable-next-line consistent-return
    numkeys.forEach((k, i) => {
      const curnum = parseFloat(k);
      const nextnum = parseFloat(numkeys[i + 1]);
      if (value > curnum && value < nextnum) {
        const curpesent = (value - curnum) / (nextnum - curnum);
        const curcolor = this.colorobjs[`${k}`];
        const nextcolor = this.colorobjs[`${numkeys[i + 1]}`];

        resultColor = new Color(
          curcolor.r + (nextcolor.r - curcolor.r) * curpesent,
          curcolor.g + (nextcolor.g - curcolor.g) * curpesent,
          curcolor.b + (nextcolor.b - curcolor.b) * curpesent
        );
      }
    });
    if (resultColor) {
      return resultColor;
    }
    return backupcolor;
  }

  update() {
    this.entities[0].traverse(item => {
      if (item instanceof Sprite) {
        const curitem = item;
        if (curitem.position.y > curitem.maxheight) {
          this.resetPosition(curitem);
          curitem.material.color = this.setColorByTime(0);
        } else {
          curitem.translateY(27 * (this.speed / 1000)); // 速度
          curitem.material.color = this.setColorByTime(
            (curitem.position.y - this.height) / (curitem.maxheight - this.height)
          );
        }
      }
    });
  }
}
