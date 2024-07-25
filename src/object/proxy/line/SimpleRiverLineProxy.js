import { TextureLoader, Color } from 'three';
import BaseColor from '../../../assets/texture/river/lambert1_BaseColor.jpg';
import Metallic from '../../../assets/texture/river/lambert1_Metallic.jpg';
import Normal from '../../../assets/texture/river/lambert1_Normal.jpg';
import Roughness from '../../../assets/texture/river/lambert1_Roughness.jpg';
import { WrapMapping } from '../../../enum';
import BaseProxy from '../BaseProxy';
import { ObjectUtils } from '../../../utils';

const Maps = [
  'map',
  'metalnessMap',
  'normalMap',
  'roughnessMap'
  // 'envMap'
];

export default class SimpleRiverLineProxy extends BaseProxy {
  static type = 'SimpleRiverLine';

  constructor(app, params) {
    super(app, params);
    this.isLine = true; // 标识
    this.isSimpleRiverLine = true;
    this.isGraphElement = true;
    this._removed = false;
    this.signRegistUpdate = false;
    this.xTotal = 0;
    this.yTotal = 0;
    this._size = 1;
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

  /**
   * 设置/获取水面颜色
   */
  set waterColor(value) {
    this.node.style.waterColor = value;
    if (this.line) this.node.lineMaterial.color = new Color(value);
  }

  get waterColor() {
    return this.node.style.waterColor;
  }

  /**
   * 设置/获取透明度
   */
  set alpha(value) {
    this.node.style.alpha = value;
    if (this.line) this.node.lineMaterial.opacity = value;
  }

  get alpha() {
    return this.node.style.alpha;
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
      this.updateNormal();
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
      this.updateNormal();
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
    if (this.line) {
      this.node.lineGeometry.points = value || [];
      this.updateNormal();
    }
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
    if (this._direction === value) return;
    this._flowSpeed = value;
  }

  get flowSpeed() {
    return this._flowSpeed;
  }

  /**
   * @description 设置/获取水流密度
   * @param {number} value -密度
   */
  set size(value) {
    this._size = value;
    if (this.line)
      Maps.forEach(key => {
        this.line.material[key].repeat.set(value || 1, value || 1);
      });
  }

  get size() {
    return this._size;
  }

  async createSimpleRiverLine() {
    const {
      name,
      id,
      width,
      faceCamera,
      radius,
      path,
      direction,
      flowSpeed,
      opacity,
      waterColor,
      size,
      alpha
    } = this.data;
    this.flowSpeed = flowSpeed;

    this.style = {
      waterColor,
      alpha,
      path,
      width,
      opacity,
      map: this.baseMap,
      metalnessMap: this.metalMap,
      normalMap: this.normalMap,
      roughnessMap: this.roughnessMap
    };

    this.width = width;
    this.faceCamera = Number(faceCamera) || 0;
    this.radius = radius || [];
    this.path = path;
    this.size = size;
    this.direction = direction;
    this.alpha = alpha;
    this.waterColor = waterColor;
    // 防止计算法线后无法更新
    // this.line.geometry.computeVertexNormals();

    // this.node.water.shouldRender = () => {
    //   if (this.app.scene.overrideMaterial) return false;
    //   return true;
    // };

    // this.node.lineMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadSimpleRiverLine() {}

  shouldDeserialize() {}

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

  initTexture() {
    [this.baseMap, this.metalMap, this.normalMap, this.roughnessMap].forEach(e => {
      e.wrapS = WrapMapping.repeat;
      e.wrapT = WrapMapping.repeat;
    });
  }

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
        this.baseMap = await this.textureLoader.loadAsync(BaseColor);
        this.metalMap = await this.textureLoader.loadAsync(Metallic);
        this.normalMap = await this.textureLoader.loadAsync(Normal);
        this.roughnessMap = await this.textureLoader.loadAsync(Roughness);
        this.initTexture();

        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createSimpleRiverLine();
        }
      }
    }
  }

  updateNormal() {
    const geometry = this.line?.geometry;
    if (geometry.hasAttribute('normal')) geometry?.deleteAttribute('normal');
    geometry.computeVertexNormals();
  }

  update() {
    if (!this.node?.line) return;
    const { material } = this.line;
    // let _sign = false;
    Maps.forEach(key => {
      if (material[key] && material[key].isTexture) {
        // if (!_sign) {
        //   _sign = true;
        this.xTotal += (this.flowSpeed / 500) * this.direction;
        // this.yTotal += this._yMapAnimationFactor;
        // }
        material[key].offset.set(this.yTotal, this.xTotal);
      }
    });
  }
}
