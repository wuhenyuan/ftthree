import { RepeatWrapping, Color } from 'three';
import BaseProxy from './BaseProxy';
import { BaseUtils } from '../../utils';
import createTween from '../../animation/TweenTool';

export default class WallProxy extends BaseProxy {
  static type = 'Wall';

  /**
   * @description 重复贴图围墙
   * @param {object} options - 参数
   * @param {string} options.name - 围墙名称
   * @param {string} options.color - 围墙颜色
   * @param {Array} options.path - 围墙路径
   * @param {string} options.map - 围墙贴图
   * @param {number} options.speed - 围墙速度
   * @param {number} options.height - 围墙高度
   * @param {number} options.alphaMap - 透明贴图
   * @param {number} options.direction - 围墙方向 0-向上 1-向左 2-向右 3-向下
   * @param {number} options.facePosition - 围墙顶面或者底面，或者无   top 1 bottom -1 none 0
   * @param {string} options.faceMap - 围墙顶部或者顶面的颜色
   * @param {number} options.faceOpacity - 围墙顶面透明度
   * @param app
   * @param params
   * @param {number} options.repeat - 贴图重复次数
   */
  constructor(app, params) {
    super(app, params);
    this.isLine = true; // 标识
    this.isGraphElement = true;

    this._color = '#15f0f5';
    this._speed = 0.2;
    this._repeat = 1;
    this._height = 10;
    this._path = [1, 0, 0, -1, 0, 0];
    this._map = null;
    this._faceMap = null;
    this._faceOpacity = 1;
    this._facePosition = 0;
    this._style = {};
  }

  get wall() {
    return this.node.wall;
  }

  get face() {
    return this.node.face;
  }

  /**
   * 设置/获取样式
   */
  set style(value) {
    this._style = value;
  }

  get style() {
    return this._style;
  }

  /**
   * 加载资源
   *
   * @param map
   * @param type
   */
  async load(map, type = 'map') {
    this[`_${type}`] = map;

    if (map) this[`${type}Texture`] = await this.app.loader.load(map);
    const texture = map ? this[`${type}Texture`] : null;
    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }
    if (texture) {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.anisotropy = 16;
    }

    if (this.wall) {
      switch (type) {
        case 'faceMap':
          this.face.material.map = texture;
          if (this._faceRepeat !== 1 && texture) {
            this.face.material.map.repeat.set(
              this._faceRepeat || 1,
              Math.abs(this._faceRepeat) || 1
            );
          }
          this.face.material.needsUpdate = true;
          break;
        case 'faceAlphaMap':
          this.face.material.alphaMap = texture;
          this.face.material.needsUpdate = true;
          break;
        case 'map':
          this.wall.material.uniforms.map.value = texture;
          break;
        default:
          this.wall.material.uniforms.transparent.value = Boolean(texture);
          if (texture) this.wall.material.uniforms.alphaMap.value = texture;
          break;
      }

      this.style[this[`_${type}`]] = map;
    }
  }

  /**
   * 设置/获取资源路径
   */
  set map(value) {
    if (value === 'defalut' || !this.node) return;
    setTimeout(() => {
      this.load(value, 'map');
    });
  }

  get map() {
    return this._map;
  }

  get alphaMap() {
    return this._alphaMap;
  }

  /**
   * 设置/获取透贴资源路径
   */
  set alphaMap(value) {
    if (value === 'defalut' || !this.node) return;
    setTimeout(() => {
      this.load(value, 'alphaMap');
    });
  }

  /**
   * 设置/获取顶面资源路径
   */
  set faceMap(value) {
    if (value === 'defalut' || !this.node) return;
    setTimeout(() => {
      this.load(value, 'faceMap');
    });
  }

  get faceMap() {
    return this._faceMap;
  }

  /**
   * 设置/获取顶面透贴资源路径
   */
  set faceAlphaMap(value) {
    if (value === 'defalut' || !this.node) return;
    setTimeout(() => {
      this.load(value, 'faceAlphaMap');
    });
  }

  get faceAlphaMap() {
    return this._faceAlphaMap;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this._path = value;
    this.node.path = value || [];
  }

  get path() {
    return this._path;
  }

  /**
   * 设置/获取墙体高度
   */
  set height(value) {
    this._height = value;
    this.node.height = value;
  }

  get height() {
    return this._height;
  }

  /**
   * 设置/获取速度
   */
  set speed(value) {
    this._speed = value;
    if (this.node.style) this.node._speed = value;
  }

  get speed() {
    return this._speed;
  }

  /**
   * 设置/获取颜色
   */
  set color(value) {
    if (value) {
      this._color = value;
      this.wall.material.uniforms.color.value.set(new Color(value));
    }
  }

  get color() {
    return this._color;
  }

  /**
   * 设置/获取填充面颜色
   */
  set faceColor(value) {
    if (value) {
      this._faceColor = value;
      if (this.face) {
        this.face.material.color.set(new Color(value));
        this.face.material.needsUpdate = true;
      }
    }
  }

  get faceColor() {
    return this._faceColor;
  }

  /**
   * 设置/获取平铺数量
   */
  set faceRepeat(value) {
    this._faceRepeat = value;
    if (this.face) {
      this.face.material.map.repeat.set(value || 1, Math.abs(value) || 1);
      this.face.material.needsUpdate = true;
    }
  }

  get faceRepeat() {
    return this._faceRepeat;
  }

  /**
   * 设置/获取填充面透明度
   */
  set faceOpacity(value) {
    this._faceOpacity = value;
    if (this.face) this.face.material.opacity = value;
  }

  get faceOpacity() {
    return this._faceOpacity;
  }

  /**
   * 设置/获取顶面位置
   */
  set facePosition(value) {
    if (this._facePosition === value) return;
    this._facePosition = value;
    if (value)
      if (this.face) {
        this.face.visible = true;
        this.face.position.set(
          0,
          value === 1
            ? (this.position[1] + this.height) * (this.scale?.[1] || 1)
            : this.position[1],
          0
        );
      } else this.createWallFace();
    else if (this.face) {
      this.face.visible = false;
      // this.wall.remove(this.face);
      // this.face = null;
    }
  }

  get facePosition() {
    return this._facePosition;
  }

  get glow() {
    return this._glow;
  }

  /**
   * @description 设置/获取对象是否泛光
   * @param {boolean} value - 是否泛光
   */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    if (!this.app.EffectManager._passes.bloomPass) return;
    if (_value) {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) {
          el.layers.enable(1);
        }
      });
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) {
          el.layers.set(0);
        }
      });
    }
  }

  update() {
    if (!this?.wall) return;
    this.wall.material.uniforms.time.value += this.speed * 0.01;
  }

  enter() {
    createTween({ scaleY: this.wall.scale.y }, { scaleY: this.scale?.[1] || 1 }, 1000)
      .onUpdate(obj => {
        this.wall.scale.y = obj.scaleY;
      })
      .onComplete(() => {})
      .start();
  }

  createWallFace() {
    const { facePosition, faceOpacity, faceRepeat, callback, path, faceColor } = this;
    this.node.createFace({
      facePosition,
      color: faceColor,
      faceOpacity,
      faceMap: this.faceMapTexture,
      faceAlphaMap: this.faceAlphaMapTexture,
      repeat: faceRepeat,
      callback,
      position: this.position,
      scale: this.scale,
      path
    });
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
  async deserialize(data) {
    super.deserialize(data);
    const { facePosition, faceOpacity, faceRepeat, callback, path, faceColor } = this.data;
    if (facePosition) {
      this.facePosition = facePosition;
      this.faceOpacity = faceOpacity || 1;
      this.faceRepeat = faceRepeat || 1;
    }
    this.callback = callback;
    this.path = path;
    this.faceColor = faceColor;
  }
}
