import {
  Group,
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
   * @param {number} options.minHeight - 粒子的最小高度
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
      minHeight: 0,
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
    this._entities = [];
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
    if (value && Array.isArray(value?.colors)) {
      const colorNode = {};
      value.colors.forEach((item) => {
        colorNode[item.per / 100] = item.color;
      });
      this._color = colorNode;
    } else {
      this._color = value;
    }
    if(value &&
      typeof this._color !== 'string' &&
      JSON.stringify(this._color).includes('{')
    ) {
        const keys = Object.keys(this._color).map(Number);
        keys.sort((a, b) => a - b); // 升序
        this.colorobjs = {};
        keys.forEach(key => {
          this.colorobjs[`${key}`] = new Color(this._color[key]);
        });
        // 补齐首尾节点
        if (!this.colorobjs['0']) {
          const head = keys[0];
          this.colorobjs['0'] = new Color(this._color[head]);
          this._color['0'] = this._color[head];
        }
        if (!this.colorobjs['1']) {
          const end = keys[keys.length - 1];
          this.colorobjs['1'] = new Color(this._color[end]);
          this._color['1'] = this._color[end];
        }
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

  get minHeight() {
    return this._minHeight;
  }

  set minHeight(value) {
    this._minHeight = value;
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
  }

  get maxHeight() {
    return this._maxHeight;
  }

  set maxHeight(value) {
    this._maxHeight = value;
  }

  get spriteScale() {
    return this._spriteScale;
  }

  set spriteScale(value) {
    this._spriteScale = value;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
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

  creatSpriteGroup(data) {
    const { count, position, color, bounds, maxHeight, minHeight, scale, speed } = data;
    this.count = count;
    this.position.set(...position);
    this.color = color;
    this.bounds = bounds;
    this.maxHeight = maxHeight;
    this.minHeight = minHeight;
    this.spriteScale = scale;
    this.speed = speed;

    const lineGroup = new Group();
    // lineGroup.renderOrder = this.node.renderOrder;
    lineGroup.position.set(...this.position);
    const materialC = this.getSpriteMaterial();
    for (let i = 0; i < this.count; i += 1) {
      const [x1, y1, x2, y2] = this.bounds;
      const positionx = this.randomNum(x1, x2, 6);
      const positiony = this.randomNum(y1, y2, 6);
      const sprite = new Sprite(materialC.clone());
      const currentHeight = Math.random() * (this.maxHeight - this.minHeight) + this.minHeight;
      sprite.position.set(positionx, currentHeight, positiony);
      sprite.maxheight = this.maxHeight;
      sprite.scale.set(this.spriteScale, this.spriteScale, this.spriteScale);
      lineGroup.add(sprite);
    }
    return lineGroup;
  }

  resetPosition(sprite) {
    const [x1, y1, x2, y2] = this.bounds;
    const positionx = this.randomNum(x1, x2, 6);
    const positiony = this.randomNum(y1, y2, 6);
    sprite.position.set(positionx, this.minHeight, positiony);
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

  update(data) {
    // dispose
    this.entities.pop();
    this.app.disposeMesh(this.lineGroup);
    this.remove(this.lineGroup);
    this.lineGroup = null;
    // create
    if(data) {
      const lineGroup = this.creatSpriteGroup(data);
      this.entities.push(lineGroup);
      this.lineGroup = lineGroup;      
    }
  }
}
