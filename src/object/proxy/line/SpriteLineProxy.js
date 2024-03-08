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
    this.updateGeometry();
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

  updateGeometry() {
    if (!this.node.lineGeometry) return;
    const { width, path, faceCamera, radius } = this.node.style;
    this.node.lineGeometry.lineWidth = width;
    this.node.lineGeometry.faceCamera = Number(faceCamera) || 0;
    this.node.lineGeometry.radius = radius || [];
    this.node.lineGeometry.points = path;
  }

  updateMaterial() {
    const { width, color, opacity, map, repeat, faceCamera } = this.node.style;
    if (color) this.node.lineMaterial.color.set(this.getColor(color));
    this.node.lineMaterial.lineWidth = width;
    this.node.lineMaterial.repeat.set(repeat || 1, 1);
    this.node.lineMaterial.opacity = opacity;
    this.node.lineMaterial.faceCamera = Number(faceCamera) || 0;
    this.node.lineMaterial.uniforms.map.value = map;
  }

  updateLine(data, notUpdatePath = true) {
    const { path, ...style } = data;
    if (path && !notUpdatePath) this.data.path = path.slice(0);
    this.updateGeometry();
    if (style) {
      this.node.style = { ...style, map: this.texture };
      this.updateMaterial();
      this.node.line.speed = style.speed;
      if (style.position) {
        this.node.position.set(...style.position);
      }
    }
  }
}
