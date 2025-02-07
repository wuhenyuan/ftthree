import { TextureLoader, Color } from 'three';
import baseMap from '../../../assets/texture/waternormals.jpg';
import { WrapMapping } from '../../../enum';
import BaseProxy from '../BaseProxy';
import { ObjectUtils } from '../../../utils';

// import { ObjectUtils } from '../../utils';

export default class RiverLineProxy extends BaseProxy {
  static type = 'RiverLine';

  constructor(app, params) {
    super(app, params);
    this.isLine = true; // 标识
    this.isRiverLine = true;
    this.isGraphElement = true;
    this._removed = false;
    this._isReflect = true;
    this.signRegistUpdate = false;
    this._waterColor = '#2294ff';
    this._sunColor = '#fffbf5';
    this.textureLoader = new TextureLoader();
  }

  get line() {
    return this.node.line;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;
    this.node.style = value;
  }

  async createRiverLine() {
    const {
      name,
      id,
      speed,
      width,
      faceCamera,
      radius,
      path,
      direction,
      flowSpeed,
      isReflect,
      ...style
    } = this.data;
    this.speed = speed;

    this.style = { ...style, map: this.texture, path, width };

    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
    this.direction = direction;
    this.flowSpeed = flowSpeed;
    this.isReflect = isReflect;
    // this.node.water.shouldRender = () => {
    //   if (this.app.scene.overrideMaterial) return false;
    //   return true;
    // };

    // this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadRiverLine() {}

  shouldDeserialize() {}

  /**
   * 设置/获取是否反射
   */
  set isReflect(value) {
    this._isReflect = value;
    this.node.water.shouldRender = () => {
      if (this.app.scene.overrideMaterial) return false;
      return value;
    };
  }

  get isReflect() {
    return this._isReflect;
  }

  /**
   * 设置/获取太阳光颜色
   */
  set sunColor(value) {
    this._sunColor = value;
    this.node.style.sunColor = value;
    if (this.line) this.node.lineMaterial.uniforms.sunColor.value = new Color(value);
  }

  get sunColor() {
    return this._sunColor;
  }

  /**
   * 设置/获取水面颜色
   */
  set waterColor(value) {
    this._waterColor = value;
    this.node.style.waterColor = value;
    if (this.line) this.node.lineMaterial.uniforms.waterColor.value = new Color(value);
  }

  get waterColor() {
    return this._waterColor;
  }

  /**
   * 设置/获取波浪深度
   */
  set size(value) {
    this.node.style.size = value;
    if (this.line) this.node.lineMaterial.uniforms.size.value = value;
  }

  get size() {
    return this.node.style.size;
  }

  /**
   * 设置/获取透明度
   */
  set alpha(value) {
    this.node.style.alpha = value;
    if (this.line) this.node.lineMaterial.uniforms.alpha.value = value;
  }

  get alpha() {
    return this.node.style.alpha;
  }

  /**
   * 设置/获取波浪密度
   */
  set distortionScale(value) {
    this.node.style.distortionScale = value;
    if (this.line) this.node.lineMaterial.uniforms.distortionScale.value = value;
  }

  get distortionScale() {
    return this.node.style.distortionScale;
  }

  /**
   * 设置/获取道路宽度
   */
  set width(value) {
    this.node.style.width = value;
    if (this.line) {
      this.node.lineMaterial.lineWidth = value;
      this.node.lineGeometry.lineWidth = value;
      this.node.lineGeometry.points = this.node.style.path;
    }
  }

  get width() {
    return this.node.style.width;
  }

  /**
   * 设置/获取弧度数组
   */
  set radius(value) {
    this.node.style.radius = value || [];
    if (this.line) {
      this.node.lineGeometry.radius = value || [];
      this.node.lineGeometry.points = this.node.style.path;
    }
  }

  get radius() {
    return this.node.style.radius;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this.node.style.path = value || [];
    if (this.line) this.node.lineGeometry.points = value || [];
  }

  get path() {
    return this.node.style.path;
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    if (this.line) {
      this.node.lineGeometry.faceCamera = Number(value) || 0;
      this.node.lineGeometry.points = this.style.path;
    }
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * @description 设置/获取河流质量
   * @param {number} value
   */
  set quality(value) {
    if (this._quality === value) return;
    this._quality = value;
  }

  get quality() {
    return this._quality;
  }

  /**
   * @description 设置/获取水流向
   * @param {number} value - 1 正向 -1 反向
   */
  set direction(value) {
    if (this._direction === value) return;
    this._direction = value;
  }

  get direction() {
    return this._direction;
  }

  /**
   * @description 设置/获取水流速度
   * @param {number} value -流速
   */
  set flowSpeed(value) {
    this._flowSpeed = value;
  }

  get flowSpeed() {
    return this._flowSpeed;
  }

  /**
   * 获取线路径点
   */
  generatePath() {
    if (this.line && this.line.geometry && this.line.geometry.isMeshLine) {
      const { positions } = this.line.geometry;
      const l = positions.length / 6;
      const path = [];
      for (let i = 0; i < l; i++) {
        path.push(positions[i * 6], positions[i * 6 + 1], positions[i * 6 + 2]);
      }
      ObjectUtils.utilsPathToWorld(path, this.node.position.toArray());

      return path;
    }
    return null;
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
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        this.texture = await this.textureLoader.loadAsync(baseMap);
        this.texture.wrapS = WrapMapping.repeat;
        this.texture.wrapT = WrapMapping.repeat;
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createRiverLine();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.line.material.uniforms.time.value += this.flowSpeed * (this.direction || 1) * 0.005;
    // this.node.lineMaterial.uniforms.offset.value.x -= this.speed * this.node.line.clock.getDelta();
    // if (!this.signRegistUpdate) {
    //   // 注册动画
    //   this.signRegistUpdate = true;
    //   this.line.material.uniforms.time.value += 60 * 1 * 0.0005;
    // }
  }
}
