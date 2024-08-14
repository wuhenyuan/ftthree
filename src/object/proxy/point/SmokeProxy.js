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
   * @param {number} options.speed - 速度0~100
   * @param {boolean} options.bloom - 是否发光，true发辉光，false不发光
   * @param app
   * @param params
   * @param {boolean} options.isBloom - 是否发光，true发辉光，false不发光
   */
  constructor(app, params) {
    super(app, params);
    this.isSmoke = true; // 标识
    this.isPoint = true;
    this._removed = false;
  }

  get activeCamera() {
    return this._activeCamera;
  }

  set activeCamera(value) {
    this._activeCamera = value;
    this.node.activeCamera = value;
  }

  get dirUrl() {
    return this._dirUrl;
  }

  set dirUrl(value) {
    this._dirUrl = value;
    this.node.dirUrl = value;
  }

  get texture() {
    return this._texture;
  }

  set texture(value) {
    this._texture = value;
    this.node.texture = value;
  }

  get size() {
    return this._size;
  }

  set size(value) {
    this._size = value;
    this.node.size = value;
    this.node.updateGeometry(this.path, { size: value });
  }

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

  set planeSize(value) {
    this._size = value;
    this.node.size = value;
  }

  get appearance() {
    return this._appearance;
  }

  set appearance(value) {
    this._appearance = value;
    this.node.appearance = value;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
    this.node.speed = value;
  }

  get bloom() {
    return this._bloom;
  }

  set bloom(value) {
    this._bloom = value;
    this.node.bloom = value;
  }

  get isBloom() {
    return this._isBloom;
  }

  set isBloom(value) {
    this._isBloom = value;
    this.node.isBloom = value;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;
    this.node.style = value;
    if (value) {
      this.planeSize = value.size;
      this.appearance = value.appearance;
      this.speed = value.speed;
      this.bloom = value.bloom;
      this.isBloom = value.isBloom;
    }
  }

  get basic() {
    return this._basic;
  }

  set basic(value) {
    this._basic = value;
    this.node.basic = value;
  }

  get textureList() {
    return this._textureList;
  }

  set textureList(value) {
    this._textureList = value;
    this.node.focus = value;
  }

  get material() {
    return this._material;
  }

  set material(value) {
    this._material = value;
    this.node.material = value;
  }

  get geometry() {
    return this._geometry;
  }

  set geometry(value) {
    this._geometry = value;
    this.node.geometry = value;
  }

  get basicPoint() {
    return this._basicPoint;
  }

  set basicPoint(value) {
    this._basicPoint = value;
    this.node.basicPoint = value;
  }

  get coord() {
    return this._coord;
  }

  set coord(value) {
    this._coord = value;
    this.node.coord = value;
  }

  get list() {
    return this._list;
  }

  set list(value) {
    this._list = value;
    this.node.list = value;
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
    this.node.count = value;
  }

  set path(value) {
    this._path = value;
    this.node.path = value;
  }

  get path() {
    return this._path;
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
    const {
      appearance,
      bloom,
      dirUrl,
      height,
      id,
      name,
      size,
      speed,
      glow,
      texture,
      isBloom,
      type,
      path
    } = this.data;
    const style = { size, speed, appearance, isBloom, bloom };
    this.height = height;
    this.style = style;
    this.glow = glow;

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
