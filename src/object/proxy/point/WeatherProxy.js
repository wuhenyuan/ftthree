import { TextureLoader, Mesh } from 'three';
import BaseProxy from '../BaseProxy';
import { MathTool } from '../../../utils';
import snow1 from '../../../assets/texture/snowflake1.png';
import snow2 from '../../../assets/texture/snowflake2.png';
import snow3 from '../../../assets/texture/snowflake3.png';
import snow4 from '../../../assets/texture/snowflake4.png';
import snow5 from '../../../assets/texture/snowflake5.png';

export default class WeatherProxy extends BaseProxy {
  static type = 'Weather';

  /**
   * @description 天气——雨、雪
   * @param {object} options - 参数
   * @param {string} options.type - 粒子类型
   * @param {number} options.count - 粒子数量
   * @param {number} options.area - 粒子范围
   * @param {number} options.speed - 粒子速度
   * @param {boolean} options.isThunder - 是否打雷
   * @param {boolean} options.isCloud - 是否多云
   * @param {Array} options.position - 粒子位置
   * @param {number} options.size - 粒子大小
   * @param {number} options.sizeAttenuation - 粒子是否近大远小  (雪)
   * @param app
   * @param params
   */
  constructor(app, params) {
    super(app, params);
    this.isWeatherProxy = true; // 标识
    this._removed = false;
    // 纹理对应路径
    this.texturePath = {
      // rain,
      snow: [snow1, snow2, snow3, snow4, snow5]
    };
  }

  get activeCamera() {
    return this._activeCamera;
  }

  set activeCamera(value) {
    this._activeCamera = value;
    this.node.activeCamera = value;
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
    this.node.count = value;
  }

  get area() {
    return this._area;
  }

  set area(value) {
    this._area = value;
    this.node.area = value;
  }

  get speed() {
    return this._speed;
  }

  set speed(value) {
    this._speed = value;
    this.node.speed = value;
  }

  get isThunder() {
    return this._isThunder;
  }

  set isThunder(value) {
    this._isThunder = value;
    this.node.isThunder = value;
  }

  get isCloud() {
    return this._isCloud;
  }

  set isCloud(value) {
    this._isCloud = value;
    this.node.isCloud = value;
  }

  get size() {
    return this._size;
  }

  set size(value) {
    this._size = value;
    this.node.size = value;
  }

  get sizeAttenuation() {
    return this._sizeAttenuation;
  }

  set sizeAttenuation(value) {
    this._sizeAttenuation = value;
    this.node.sizeAttenuation = value;
  }

  get sizeAttenuation() {
    return this._sizeAttenuation;
  }

  set weatherType(value) {
    this._weatherType = value;
    this.node.type = value;
  }

  get weatherType() {
    return this._weatherType;
  }

  set style(value) {
    this._style = value;
    this.node.style = value;
    if (value) {
      this.count = value.count;
      this.area = value.area;
      this.speed = value.speed;
      this.isThunder = value.isThunder;
      this.isCloud = value.isCloud;
      this.size = value.size;
      this.sizeAttenuation = value.sizeAttenuation;
      this.weatherType = value.weatherType;
    }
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
      const node = this.objects.createNode('weather', data);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.addWeather(data);
        }
      }
    }
    // else this.updateWeather(data);
  }

  addWeather(data) {
    const {
      id,
      name,
      weatherType = 'rain',
      count = 0,
      area = 0,
      speed = 0,
      isThunder = false,
      isCloud = false,
      size = 0,
      sizeAttenuation = false
    } = data;
    const style = { weatherType, count, area, speed, isThunder, isCloud, size, sizeAttenuation };
    // this.node.type = weatherType;
    this.style = style;

    this.activeCamera = this.app.activeCamera;
    this.material = [];
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
    const texturePath = this.texturePath[weatherType];
    switch (weatherType) {
      case 'rain':
        if (this.isCloud) this.node.addCloud();
        if (this.isThunder) this.node.addThunder();
        this.node.addRain();
        break;
      case 'snow':
        this.node.addParticle(texturePath, 5);
        break;
      default:
        break;
    }
  }

  updateWeather(jsonData) {
    // this.node.remove(...this.node.children);
    // this.node.cloudParticles = []; // 清空云
    // this.data = jsonData;
    // this.node._position = jsonData.position;
    // this.addWeather();
    this.removeNode(this.node);
    this.node = null;
    this.app.animationManager.unload(`${jsonData.name}Update_${jsonData.id}`);
    this.deserialize(jsonData);
    this.app.objects.addObject(this); // 重新绑定node于该proxy
  }

  // 修改
  update(path, style) {
    this.node.update(path, style);
  }
}
