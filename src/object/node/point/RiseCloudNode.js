import {
  Mesh,
  Vector3,
  Clock,
  PlaneGeometry,
  MeshBasicMaterial,
  AdditiveBlending,
  TextureLoader,
  MeshLambertMaterial,
  PointLight,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  PointsMaterial,
  Points,
  Box3,
  BufferAttribute,
  RGBAFormat,
  Group
} from 'three';
import BaseNode from '../BaseNode';
import lightSpot from '../../../assets/texture/lightSpot1.png';
import { MathTool } from '../../../utils';

export default class RiseCloudNode extends BaseNode {
  static type = 'RiseCloud';

  constructor() {
    super();
    this.isEntityNode = true; // 标识
    this.geometry = undefined; 
  }

  get color() {
    return this._color;
  }

  set color(value) {
    if (value && Array.isArray(value?.colors)) {
      const colorNode = {};
      value.colors.forEach(item => {
        colorNode[item.per / 100] = item.color;
      });
      this._color = colorNode;
    } else {
      this._color = value;
    }
    if (value && typeof this._color !== 'string' && JSON.stringify(this._color).includes('{')) {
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
    return this._size;
  }

  set spriteScale(value) {
    this._size = value;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
  }

  createPoint() {
    this.geometry = this.createGeometry(0xcccccc, this.count);
    const materials = this.createMaterial(lightSpot, this.count);
    const points = new Points(this.geometry, materials);
    this.add(points);
  }

  createGeometry() {
    // 通过自定义几何体设置粒子位置
    const geometry = new BufferGeometry();
    const vertices = [];
    this.positions = [];
    const colors = [];
    const velocities = [];
    const [x1, y1, x2, y2] = this.bounds;

    for (let i = 0; i < this.count; i++) {
      const positionx = MathTool.randomNum(x1, x2, 6);
      const positiony = MathTool.randomNum(y1, y2, 6);
      vertices.push(
        positionx,
        Math.random() * (this.maxHeight - this.minHeight) + this.minHeight,
        positiony
      );
      velocities.push(Math.random() - 0.5 / 3, this.speed + Math.random() / 5);

      // // 颜色随机明暗度
      const color = this.setColorByTime(0);
      const asHSL = {};
      color.getHSL(asHSL);
      color.setHSL(asHSL.h, asHSL.s, asHSL.l * Math.random());
      colors.push(color.r, color.g, color.b);
    }
    this.positions = vertices;
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.needsUpdate = true;
    // geometry.setAttribute('velocity', new Float32BufferAttribute(velocities, 2)); // xy两个方向上的偏移量

    return geometry;
  }

  createMaterial() {
    // 使用图片纹理材质
    const texture = new TextureLoader().load(lightSpot);
    // for (let i = 0; i < typeNum; i++) {
    const material = new PointsMaterial({
      size: this.size || 50,
      map: texture, // 纹理
      transparent: true, // 透明
      opacity: 0.6, // 透明度
      depthTest: false, // 可以去掉texture的黑色背景
      blending: AdditiveBlending, // 融合模式
      sizeAttenuation: false, // 粒子远小近大
      // color: '#008000',
      fog: false
    });
    //   materials.push(material);
    // }
    return material;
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

  // 动画更新
  update() {
      this.geometrys.forEach(points => {
        const postBufferAttr = points.getAttribute('position');
        for (let i = 0; i < postBufferAttr.count; i++) {
          let posY = postBufferAttr.getY(i);
          if (posY <= 0) posY = this.area;
          postBufferAttr.setY(i, posY);
        }
        postBufferAttr.needsUpdate = true;
      });
    }
  

  // 销毁



   
}
