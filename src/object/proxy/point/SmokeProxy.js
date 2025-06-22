import { TextureLoader, Mesh } from 'three';
import BaseProxy from '../BaseProxy';
import fire1 from '../../../assets/texture/fire/1.png';
import fire2 from '../../../assets/texture/fire/2.png';
import fire3 from '../../../assets/texture/fire/3.png';
import fire4 from '../../../assets/texture/fire/4.png';
import fire5 from '../../../assets/texture/fire/5.png';
import fire6 from '../../../assets/texture/fire/6.png';
import fire7 from '../../../assets/texture/fire/7.png';
import fire8 from '../../../assets/texture/fire/8.png';
import fire9 from '../../../assets/texture/fire/9.png';
import fire10 from '../../../assets/texture/fire/10.png';

import fountain1 from '../../../assets/texture/fountain/1.png';
import fountain2 from '../../../assets/texture/fountain/2.png';
import fountain3 from '../../../assets/texture/fountain/3.png';
import fountain4 from '../../../assets/texture/fountain/4.png';
import fountain5 from '../../../assets/texture/fountain/5.png';
import fountain6 from '../../../assets/texture/fountain/6.png';
import fountain7 from '../../../assets/texture/fountain/7.png';
import fountain8 from '../../../assets/texture/fountain/8.png';
import fountain9 from '../../../assets/texture/fountain/9.png';
import fountain10 from '../../../assets/texture/fountain/10.png';
import { BaseUtils } from '../../../utils';

export default class SmokeProxy extends BaseProxy {
  static type = 'Smoke';

  /**
   * @description 序列帧动画，表现闪烁，火光，烟雾等
   * @param {object} options - 参数
   * @param {string} options.dirUrl - 贴图路径目录
   * @param {Array} options.texture - 包含贴图名的String序列
   * @param {number} options.size - 贴图大小
   * @param {number} options.appearance - 1整个面向镜头，2垂直面向镜头，3水平放置
   * //  *  @param {number} options.height - 相对坐标点高度
  //  * @param {number} options.speed - 速度0~100
   * @param app
   * @param params
   */
  constructor(app, params) {
    super(app, params);
    this.isSmoke = true; // 标识
    this.isPoint = true;
    this._removed = false;
  }

  /**
   * 获取当前激活相机
   * @returns {THREE.Camera}
   */
  get activeCamera() {
    return this._activeCamera;
  }

  /**
   * 设置当前激活相机
   * @param {THREE.Camera} value
   */
  set activeCamera(value) {
    this._activeCamera = value;
    this.node.activeCamera = value;
  }

  /**
   * 获取资源路径
   * @returns {string}
   */
  get dirUrl() {
    return this._dirUrl;
  }

  /**
   * 设置资源路径
   * @param {string} value
   */
  set dirUrl(value) {
    this._dirUrl = value;
    this.node.dirUrl = value;
  }

  /**
   * 获取纹理
   * @returns {THREE.Texture}
   */
  get texture() {
    return this._texture;
  }

  /**
   * 设置纹理
   * @param {THREE.Texture} value
   */
  set texture(value) {
    this._texture = value;
    this.node.texture = value;
  }

  /**
   * 获取尺寸
   * @returns {{ x: number, y: number }}
   */
  get size() {
    return this._size;
  }

  /**
   * 设置尺寸，并更新路径几何
   * @param {{ x: number, y: number }} value
   */
  set size(value) {
    this._size = value;
    this.node.size = value;
    this.node.updateGeometry(this.path, { size: value });
  }

  /**
   * 获取平面尺寸（等同于 size）
   * @returns {{ x: number, y: number }}
   */
  get planeSize() {
    return this._size;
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
        if (!el.ignoreTraverse) el.layers.enable(1);
      });
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.set(0);
      });
    }
  }

  /**
   * 设置平面尺寸（等同于 size）
   * @param {{ x: number, y: number }} value
   */
  set planeSize(value) {
    this._size = value;
    this.node.size = value;
  }

  /**
   * 获取外观配置
   * @returns {Object}
   */
  get appearance() {
    return this._appearance;
  }

  /**
   * 设置外观配置
   * @param {Object} value
   */
  set appearance(value) {
    this._appearance = value;
    this.node.appearance = value;
  }

  /**
   * 获取速度
   * @returns {number}
   */
  get speed() {
    return this._speed;
  }

  /**
   * 设置速度
   * @param {number} value
   */
  set speed(value) {
    this._speed = value;
    this.node.speed = value;
  }

  /**
   * 获取样式对象
   * @returns {{ size: Object, appearance: Object, speed: number }}
   */
  get style() {
    return this._style;
  }

  /**
   * 设置样式并应用样式属性
   * @param {{ size: Object, appearance: Object, speed: number }} value
   */
  set style(value) {
    this._style = value;
    this.node.style = value;
    if (value) {
      this.planeSize = value.size;
      this.appearance = value.appearance;
      this.speed = value.speed;
    }
  }

  /**
   * 获取基础模式启用状态
   * @returns {boolean}
   */
  get basic() {
    return this._basic;
  }

  /**
   * 设置基础模式
   * @param {boolean} value
   */
  set basic(value) {
    this._basic = value;
    this.node.basic = value;
  }

  /**
   * 获取纹理列表
   * @returns {THREE.Texture[]}
   */
  get textureList() {
    return this._textureList;
  }

  /**
   * 设置纹理列表并绑定焦点
   * @param {THREE.Texture[]} value
   */
  set textureList(value) {
    this._textureList = value;
    this.node.focus = value;
  }

  /**
   * 获取材质
   * @returns {THREE.Material}
   */
  get material() {
    return this._material;
  }

  /**
   * 设置材质
   * @param {THREE.Material} value
   */
  set material(value) {
    this._material = value;
    this.node.material = value;
  }

  /**
   * 获取几何体
   * @returns {THREE.BufferGeometry}
   */
  get geometry() {
    return this._geometry;
  }

  /**
   * 设置几何体
   * @param {THREE.BufferGeometry} value
   */
  set geometry(value) {
    this._geometry = value;
    this.node.geometry = value;
  }

  /**
   * 获取基础控制点
   * @returns {any}
   */
  get basicPoint() {
    return this._basicPoint;
  }

  /**
   * 设置基础控制点
   * @param {any} value
   */
  set basicPoint(value) {
    this._basicPoint = value;
    this.node.basicPoint = value;
  }

  /**
   * 获取坐标信息
   * @returns {any}
   */
  get coord() {
    return this._coord;
  }

  /**
   * 设置坐标信息
   * @param {any} value
   */
  set coord(value) {
    this._coord = value;
    this.node.coord = value;
  }

  /**
   * 获取元素列表
   * @returns {any[]}
   */
  get list() {
    return this._list;
  }

  /**
   * 设置元素列表
   * @param {any[]} value
   */
  set list(value) {
    this._list = value;
    this.node.list = value;
  }

  /**
   * 获取元素数量
   * @returns {number}
   */
  get count() {
    return this._count;
  }

  /**
   * 设置元素数量
   * @param {number} value
   */
  set count(value) {
    this._count = value;
    this.node.count = value;
  }

  /**
   * 获取路径数据
   * @returns {any[]}
   */
  get path() {
    return this._path;
  }

  /**
   * 设置路径数据
   * @param {any[]} value
   */
  set path(value) {
    this._path = value;
    this.node.path = value;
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
    // 执行添加的操作
    if (!this.node) {
      // debugger;
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          if (data.complete) data.complete(this);
          this.addSmoke();
        }
      }
    }
  }

  addSmoke() {
    // 初始化数值
    const { appearance, dirUrl, height, id, name, size, speed, glow, texture, type, path } =
      this.data;
    const style = { size, speed, appearance };
    this.height = height;
    this.style = style;

    // 创建smoke
    this.activeCamera = this.app.activeCamera;
    this.textureList = [];
    this.material = [];
    let num = 0;
    if (type === 'fire') {
      this.dirUrl = '';
      this.texture = [fire1, fire2, fire3, fire4, fire5, fire6, fire7, fire8, fire9, fire10];
    } else if (type === 'fountain') {
      this.dirUrl = '';
      this.texture = [
        fountain1,
        fountain2,
        fountain3,
        fountain4,
        fountain5,
        fountain6,
        fountain7,
        fountain8,
        fountain9,
        fountain10
      ];
    } else {
      this.dirUrl = dirUrl;
      this.texture = texture;
    }
    for (let i = 0; i < this.texture.length; i++) {
      // todo: resolve eslint
      // eslint-disable-next-line no-loop-func
      this.textureList[i] = new TextureLoader().load(this.dirUrl + this.texture[i], () => {
        if (num === this.texture.length - 1) {
          if (this.callback) {
            this.callback();
          }
        } else {
          num++;
        }
      });
    }
    this.geometry = this.node.getPlaneGeometry(this.planeSize, this.planeSize);
    this.basic = new Mesh(this.node.getPlaneGeometry());

    this.basicPoint = [];
    this.coord = [];
    this.list = 0;
    this.count = [];
    this.path = path;

    this.glow = glow;
    // 注册动画
    this.app.animationManager.regist(
      `${name}Update_${id}`,
      this.updateMapAppearance.bind(this, undefined, undefined)
    );
  }

  updateMapAppearance() {
    this.node.updateMapAppearance();
  }

  // 修改
  update(path, style) {
    this.node.update(path, style);
  }
}
