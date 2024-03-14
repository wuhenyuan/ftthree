import { RepeatWrapping } from 'three';
import BaseProxy from '../BaseProxy';
// import { ObjectUtils } from '../../utils';


export default class SpriteLineProxy extends BaseProxy {
  static type = 'SpriteLine';

  constructor(app, params) {
    super(app, params);
    this.isSpriteLineProxy = true;
    this._removed = false;
  }

  get line() {
    return this.node.line;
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
    if (this.node.line) {
      this.node.lineMaterial.uniforms.map.value = this.texture;
      this.node.style.map = map;
    }
  }

  /**
   * 设置/获取平铺数量
   */
  set repeat(value) {
    this.node.style.repeat = value;
    this.node.lineMaterial.repeat.set(value || 1, 1);
  }

  get repeat() {
    return this.node.style.repeat;
  }

  /**
   * 设置/获取颜色
   */
  set color(value) {
    if (value) {
      this.node.style.color = value;
      this.node.lineMaterial.color.set(this.node.getColor(value));
    }
  }

  get color() {
    return this.node.style.color;
  }

  /**
   * 设置/获取透明度
   */
  set opacity(value) {
    this.node.style.opacity = value;
    this.node.lineMaterial.opacity = value;
  }

  get opacity() {
    return this.node.style.opacity;
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.node.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.node.style.path;
  }

  get faceCamera() {
    return this.node.style.faceCamera;
  }

  /**
   * 设置/获取道路宽度
   */
  set width(value) {
    this.node.style.width = value;
    this.node.lineMaterial.lineWidth = value;
    this.node.lineGeometry.lineWidth = value;
    this.node.lineGeometry.points = this.node.style.path;
  }

  get width() {
    return this.node.style.width;
  }

  /**
   * 设置/获取速度
   */
  set speed(value) {
    this._speed = value;
    if (this.node.style) this.node.style.speed = value;
  }

  get speed() {
    return this._speed;
  }

  /**
   * 设置/获取弧度数组
   */
  set radius(value) {
    this.node.style.radius = value || [];
    this.node.lineGeometry.radius = value || [];
    this.node.lineGeometry.points = this.node.style.path;
  }

  get radius() {
    return this.node.style.radius;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this.node.style.path = value || [];
    this.node.lineGeometry.points = value || [];
  }

  get path() {
    return this.node.style.path;
  }

  createSpriteLine() {
    const { name, id, speed, width, faceCamera, radius, path, ...style } = this.data;
    this.speed = speed;
    this.node.style = { ...style, map: this.texture, path, width };

    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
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
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createSpriteLine();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.node.lineMaterial.uniforms.offset.value.x -= this.speed * this.node.line.clock.getDelta();
  }

  //   updateGeometry() {
  //     if (!this.node.lineGeometry) return;
  //     const { width, path, faceCamera, radius } = this.node.style;
  //     this.node.lineGeometry.lineWidth = width;
  //     this.node.lineGeometry.faceCamera = Number(faceCamera) || 0;
  //     this.node.lineGeometry.radius = radius || [];
  //     this.node.lineGeometry.points = path;
  //   }

  //   updateMaterial() {
  //     const { width, color, opacity, map, repeat, faceCamera } = this.node.style;
  //     if (color) this.node.lineMaterial.color.set(this.getColor(color));
  //     this.node.lineMaterial.lineWidth = width;
  //     this.node.lineMaterial.repeat.set(repeat || 1, 1);
  //     this.node.lineMaterial.opacity = opacity;
  //     this.node.lineMaterial.faceCamera = Number(faceCamera) || 0;
  //     this.node.lineMaterial.uniforms.map.value = map;
  //   }

  //   updateLine(data, notUpdatePath = true) {
  //     const { path, ...style } = data;
  //     if (path && !notUpdatePath) this.data.path = path.slice(0);
  //     this.updateGeometry();
  //     if (style) {
  //       this.node.style = { ...style, map: this.texture };
  //       this.updateMaterial();
  //       this.node.line.speed = style.speed;
  //       if (style.position) {
  //         this.node.position.set(...style.position);
  //       }
  //     }
  //   }
}
