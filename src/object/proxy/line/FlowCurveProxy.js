import { RepeatWrapping } from 'three';
import LineProxy from '../LineProxy';
// import { ObjectUtils } from '../../utils';

export default class FlowCurveProxy extends LineProxy {
  static type = 'FlowCurve';

  constructor(app, params) {
    super(app, params);
    this.isFlowCurveProxy = true;
    this._removed = false;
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
      this.style.map = map;
    }
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometry.faceCamera = Number(value) || 0;
    this.node.lineGeometry.points = this.style.path;
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this.style.path = value || [];
    this.node.lineGeometry.points = this.node.getPoints(value, this.subdivide);
  }

  get path() {
    return this.style.path;
  }

  /**
   * 设置/获取段数
   */
  set subdivide(value) {
    this.style.subdivide = value || 0;
    this.node.lineGeometry.points = this.node.getPoints(this.path, value);
  }

  get subdivide() {
    return this.style.subdivide;
  }

  createFlowCurve() {
    const { name, id, speed, width, faceCamera, radius, path, subdivide, ...style } = this.data;
    this.speed = speed;
    this.style = { ...style, map: this.texture, path, width };
    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
    this.subdivide = subdivide;
    this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.node.lineGeometry.points = this.node.getPoints(path, subdivide);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadFlowCurve() {}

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
          this.createFlowCurve();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.node.lineMaterial.uniforms.offset.value.x -= this.speed * this.node.line.clock.getDelta();
  }
}
