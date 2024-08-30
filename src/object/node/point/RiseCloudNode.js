import {
  // Mesh,
  // Vector3,
  // Clock,
  // PlaneGeometry,
  // MeshBasicMaterial,
  AdditiveBlending,
  TextureLoader,
  // MeshLambertMaterial,
  // PointLight,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  PointsMaterial,
  Points,
  // Box3,
  // BufferAttribute,
  // RGBAFormat,
  // Group,
  SRGBColorSpace
} from 'three';
import BaseNode from '../BaseNode';
import lightSpot from '../../../assets/texture/lightSpot1.png';
import { MathTool } from '../../../utils';

export default class RiseCloudNode extends BaseNode {
  static type = 'RiseCloud';

  constructor() {
    super();
    this.isSpaceEffectNode = true; // 标识
    this.geometry = undefined;
    this._bounds = [-2000, -2000, 2000, 2000];
    this._speed = 10;
    this._maxHeight = 200;
    this._minHeight = -100;
    this._size = 200;
    this._speed = 10;
    this._count = 1000;
    this._color = {
      type: 'linear-gradient',
      angle: '0',
      colors: [
        {
          color: 'rgba(0, 200, 255, 1)',
          per: 30
        },
        {
          color: 'rgba(200, 0, 255, 1)',
          per: 70
        }
      ]
    };
    const texture = new TextureLoader().load(lightSpot);
    this.material = new PointsMaterial({
      size: this.size || 50,
      map: texture, // 纹理
      transparent: true, // 透明
      opacity: 0.8, // 透明度
      depthTest: false, // 可以去掉texture的黑色背景
      blending: AdditiveBlending, // 融合模式
      sizeAttenuation: true, // 粒子远小近大
      fog: false,
      vertexColors: true // 矢量随机颜色关键
    });
    this.points = undefined;
  }

  get color() {
    return this._color;
  }

  set color(value) {
    if (value && Array.isArray(value?.colors)) {
      const colorNode = {};
      value.colors.forEach(item => {
        const per = item.per / 100;
        // 已存在该值则将后来的值作为最终值 确保最终对象至少存在两个key
        if (colorNode[per]) {
          if (per === 0) colorNode[per + 0.001] = item.color;
          else {
            colorNode[per - 0.001] = colorNode[per];
            colorNode[per] = item.color;
          }
        } else colorNode[per] = item.color;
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
    this.updateColor();
  }

  get bounds() {
    return this._bounds;
  }

  set bounds(value) {
    if (this._bounds !== value) {
      this._bounds = value;
      this.updateGeometry();
    }
  }

  get minHeight() {
    return this._minHeight;
  }

  set minHeight(value) {
    if (this._minHeight !== value) {
      this._minHeight = value;
      this.updateGeometry();
    }
  }

  get count() {
    return this._count;
  }

  set count(value) {
    if (this._count !== value) {
      this._count = value;
      this.updateGeometry();
    }
  }

  get maxHeight() {
    return this._maxHeight;
  }

  set maxHeight(value) {
    if (this._maxHeight !== value) this.updateGeometry();
    this._maxHeight = value;
  }

  get size() {
    return this._size;
  }

  set size(value) {
    this._size = value;
    this.material.size = value;
    this.material.needsUpdate = true;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
  }

  createPoint() {
    this.geometry = this.createGeometry(0xcccccc, this.count);
    this.points = new Points(this.geometry, this.material);
    this.add(this.points);
  }

  createGeometry() {
    if (this.geometry) this.geometry.dispose();
    const geometry = new BufferGeometry();
    const vertices = [];
    this.positions = [];
    const colors = [];
    const [x1, y1, x2, y2] = this.bounds;

    for (let i = 0; i < this.count; i++) {
      const positionx = MathTool.randomNum(x1, x2, 6);
      const positiony = MathTool.randomNum(y1, y2, 6);
      const y = Math.random() * (this.maxHeight - this.minHeight) + this.minHeight;
      vertices.push(positionx, y, positiony);
      const color = new Color();
      // 颜色随机
      const color1 = this.setColorByTime((y - this.minHeight) / (this.maxHeight - this.minHeight));
      color.setRGB(color1.r, color1.g, color1.b, SRGBColorSpace);
      colors.push(color.r, color.g, color.b);
    }
    this.positions = vertices;
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    geometry.needsUpdate = true;

    return geometry;
  }

  updateGeometry() {
    const vertices = [];
    this.positions = [];
    const [x1, y1, x2, y2] = this.bounds;
    for (let i = 0; i < this.count; i++) {
      const positionx = MathTool.randomNum(x1, x2, 6);
      const positiony = MathTool.randomNum(y1, y2, 6);
      const y = Math.random() * (this.maxHeight - this.minHeight) + this.minHeight;
      vertices.push(positionx, y, positiony);
    }
    this.positions = vertices;
    this.geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  }

  updateColor() {
    const colors = [];
    for (let i = 0; i < this.count; i++) {
      const color = new Color();
      const y = Math.random() * (this.maxHeight - this.minHeight) + this.minHeight;
      // 颜色随机
      const color1 = this.setColorByTime((y - this.minHeight) / (this.maxHeight - this.minHeight));
      color.setRGB(color1.r, color1.g, color1.b, SRGBColorSpace);
      colors.push(color.r, color.g, color.b);
    }
    this.geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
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
    const postBufferAttr = this.geometry.getAttribute('position');
    for (let i = 0; i < postBufferAttr.count; i++) {
      let posY = postBufferAttr.getY(i);
      if (posY >= this.maxHeight) {
        posY = Math.random() * (this.maxHeight - this.minHeight) + this.minHeight; // 重置出生点
      } else {
        posY += 27 * (this.speed / 1000);
      }
      postBufferAttr.setY(i, posY);
    }
    postBufferAttr.needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.points.dispose();
  }
}
