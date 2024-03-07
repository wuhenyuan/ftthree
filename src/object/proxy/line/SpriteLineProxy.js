import BaseProxy from '../BaseProxy';
// import { ObjectUtils } from '../../utils';
import { RepeatWrapping } from 'three';

export default class SpriteLineProxy extends BaseProxy {
  static type = 'SpriteLine';

  constructor(app, params) {
    super(app, params);
    this.isSpriteLineProxy = true;
    this._removed = false;
  }

  get line() {
    this.node.line;
  }

  /**
   * 设置/获取资源路径
   */
  set map(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get map() {
    return this._map;
  }

  /**
   * 加载资源
   *
   * @param map
   */
  async load(map) {
    this._map = map;

    this.texture = await this.app.loader.load(map);
    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }

    this.texture.wrapS = RepeatWrapping;
    this.texture.wrapT = RepeatWrapping;
    this.texture.anisotropy = 16;
  }

  createSpriteLine() {
    const { name, id, ...style } = this.data;
    this.node.style = { ...style, map: this.texture };
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadSpriteLine() {}

  shouldDeserialize() {}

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
    if (data.map && (data.map !== this.map || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await this.load(data.map);
        if (node.isReady) {
          super.deserialize(data);
          this.data = data;
          this.createSpriteLine();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    const { speed } = this.data;
    this.node.lineMaterial.uniforms.offset.value.x -= speed * this.node.line.clock.getDelta();
  }

  updateLine(data, notUpdatePath = true) {
    const { path, ...style } = data;
    if (path && !notUpdatePath) this.data.path = path.slice(0);
    if (style) {
      this.node.style = { ...style, map: this.texture };
      this.node.line.speed = style.speed;
      if (style.position) {
        this.node.position.set(...style.position);
      }
    }
  }
}
