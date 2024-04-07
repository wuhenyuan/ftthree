import {
  TextureLoader,
  Mesh,
} from 'three';
import BaseProxy from '../BaseProxy';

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
    this.isSmokeProxy = true; // 标识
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
    if(value) {
      this.size = value.size;
      this.appearance =  value.appearance;
      this.speed =  value.speed;
      this.bloom =  value.bloom;
      this.isBloom =  value.isBloom;
    }
  }

  get basic() {
    return this._basic;
  }

  set basic(value) {
    this._basic = value;
    this.node.basic = value;
  }

  get focus() {
    return this._focus;
  }

  set focus(value) {
    this._focus = value;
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
          this.addSmoke();
        }
      }
    }
  }

  addSmoke() {
    // 初始化数值
    const { appearance, bloom, dirUrl, height, id, name, size, speed, texture, isBloom } = this.data;
    const style = { size, speed, appearance, isBloom, bloom};
    this.dirUrl = dirUrl;
    this.texture =texture;
    this.height = height;
    this.style = style;

    // 创建smoke
    this.activeCamera = this.app.activeCamera;
    this.focus = [];
    this.material = [];
    let num = 0;
    for (let i = 0; i < this.texture.length; i++) {
      // todo: resolve eslint
      // eslint-disable-next-line no-loop-func
      this.focus[i] = new TextureLoader().load(this.dirUrl + this.texture[i], () => {
        if (num === this.texture.length - 1) {
          if (this.callback) {
            this.callback();
          }
        } else {
          num++;
        }
      });
    }
    this.geometry = this.node.getPlaneGeometry(this.size, this.size);
    this.basic = new Mesh(this.node.getPlaneGeometry());

    this.basicPoint = [];
    this.coord = [];
    this.list = 0;
    this.count = [];
    this.node.addParticle(this.position);
    // 注册动画
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this, undefined, undefined));
  }

  // 修改
  update(path, style) {
    this.node.update(path, style);
  }
}
