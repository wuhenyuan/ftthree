import BaseProxy from '../BaseProxy';
// import { ObjectUtils } from '../../utils';
import { BufferAttribute, BufferGeometry, RepeatWrapping, Mesh, Clock, DoubleSide } from 'three';
import { MeshLine, MeshLineMaterial } from 'three.meshline';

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
   * 设置/获取模型资源路径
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
    const { name, id, path, ...style } = this.data;
    const geometry = this.createLineGeometry();
    const meshLine = new MeshLine();
    meshLine.setGeometry(geometry);
    const material = this.getLineMaterial();
    material.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    const spriteLine = new Mesh(meshLine.geometry, material);
    spriteLine.clock = new Clock();
    this.node.line = spriteLine;
    this.updateLine(path, style);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  /**
   * @description 获取线的材质
   * @param {*} lineWidth - 线宽
   * @param {*} map - 纹理图路径
   * @returns {material} 材质
   */
  getLineMaterial() {
    const { width, polygonOffset, polygonOffsetUnits, polygonOffsetFactor, color, opacity } =
      this.data;
    return new MeshLineMaterial({
      map: this.texture,
      color: (color && color.startsWith('#')) || color.startsWith('rgba') ? color : `#${color}`,
      opacity,
      useMap: true,
      lineWidth: width,
      sizeAttenuation: false,
      transparent: true,
      depthTest: true,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });
  }

  /**
   * @param {*} path - 飞线路径
   * @returns {geometry}线几何
   */
  createLineGeometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(this.data.path), 3));
    return geometry;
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
    this.node.line.material.uniforms.offset.value.x -= speed * this.node.line.clock.getDelta();
  }

  updateLine(path, style, notUpdatePath = true) {
    if (path && !notUpdatePath) this.data.path = path.slice(0);
    this.updateGeometry(path, this.data);
    if (style) {
      this.node.line.speed = style.speed;
      this.updateMaterial(style);

      if (style.position) {
        this.node.position.set(...style.position);
      }
    }
  }

  updateGeometry(path, style) {
    this.node.line.geometry.lineWidth = style.width;
    this.node.line.geometry.faceCamera = Number(style.faceCamera) || 0;
    this.node.line.geometry.radius = style.radius || [];
    this.node.line.geometry.points = path;
  }

  updateMaterial(style) {
    const { map, width, repeat, opacity, color, isBloom } = style;

    this.node.line.material.lineWidth = width;
    this.node.line.material.repeat.set(repeat || 1, 1);
    if (color)
      this.node.line.material.color.set(
        (color && color.startsWith('#')) || color.startsWith('rgba') ? color : `#${color}`
      );
    this.node.line.material.opacity = opacity;

    this.node.line.material.faceCamera = Number(style.faceCamera) || 0;

    if (map) {
      this.map = map;
      this.texture.wrapS = RepeatWrapping;
      this.texture.wrapT = RepeatWrapping;
      this.texture.anisotropy = 16;
      this.node.line.material.uniforms.map.value = this.texture;
    }
    this.node.line.material.side = DoubleSide;
  }
}
