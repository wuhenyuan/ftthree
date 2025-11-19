import BaseProxy from '../BaseProxy';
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
    this.isWeather = true; // 标识
    this._removed = false;
    this.isTest = true;
    // 纹理对应路径
    this.texturePath = {
      // rain,
      snow: [snow1, snow2, snow3, snow4, snow5]
    };
  }

  /**
   * 获取当前激活相机
   * @returns {THREE.Camera}
   */
  get activeCamera() {
    return this._activeCamera;
  }

  /**
   * 设置当前激活相机
   * @param {THREE.Camera} value
   */
  set activeCamera(value) {
    this._activeCamera = value;
    this.node.activeCamera = value;
  }

  /**
   * 获取粒子数量
   * @returns {number}
   */
  get count() {
    return this._count;
  }

  /**
   * 设置粒子数量
   * @param {number} value
   */
  set count(value) {
    this._count = value;
    this.node.count = value;
  }

  /**
   * 获取粒子分布区域范围
   * @returns {{ x: number, y: number, z: number }}
   */
  get area() {
    return this._area;
  }

  /**
   * 设置粒子分布区域范围
   * @param {{ x: number, y: number, z: number }} value
   */
  set area(value) {
    this._area = value;
    this.node.area = value;
  }

  /**
   * 获取粒子运动速度
   * @returns {number}
   */
  get speed() {
    return this._speed;
  }

  /**
   * 设置粒子运动速度
   * @param {number} value
   */
  set speed(value) {
    this._speed = value;
    this.node.speed = value;
  }

  /**
   * 是否为雷电天气
   * @returns {boolean}
   */
  get isThunder() {
    return this._isThunder;
  }

  /**
   * 设置是否为雷电天气
   * @param {boolean} value
   */
  set isThunder(value) {
    this._isThunder = value;
    this.node.isThunder = value;
  }

  /**
   * 是否为多云天气
   * @returns {boolean}
   */
  get isCloud() {
    return this._isCloud;
  }

  /**
   * 设置是否为多云天气
   * @param {boolean} value
   */
  set isCloud(value) {
    this._isCloud = value;
    this.node.isCloud = value;
  }

  /**
   * 获取粒子尺寸
   * @returns {number}
   */
  get size() {
    return this._size;
  }

  /**
   * 设置粒子尺寸
   * @param {number} value
   */
  set size(value) {
    this._size = value;
    this.node.size = value;
  }

  /**
   * 获取粒子大小是否随距离衰减
   * @returns {boolean}
   */
  get sizeAttenuation() {
    return this._sizeAttenuation;
  }

  /**
   * 设置粒子大小是否随距离衰减
   * @param {boolean} value
   */
  set sizeAttenuation(value) {
    this._sizeAttenuation = value;
    this.node.sizeAttenuation = value;
  }

  /**
   * 设置天气类型（例如：rain、snow、fog、clear）
   * @param {string} value
   */
  set weatherType(value) {
    this._weatherType = value;
    this.node.type = value;
  }

  /**
   * 获取天气类型
   * @returns {string}
   */
  get weatherType() {
    return this._weatherType;
  }

  /**
   * 设置整体风格属性对象，同时同步多个属性
   * @param {{
   *   count: number,
   *   area: { x: number, y: number, z: number },
   *   speed: number,
   *   isThunder: boolean,
   *   isCloud: boolean,
   *   size: number,
   *   sizeAttenuation: boolean,
   *   weatherType: string
   * }} value
   */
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

  /**
   * 获取材质
   * @returns {THREE.Material}
   */
  get material() {
    return this._material;
  }

  /**
   * 设置材质
   * @param {THREE.Material} value
   */
  set material(value) {
    this._material = value;
    this.node.material = value;
  }

  /**
   * 获取几何体
   * @returns {THREE.BufferGeometry}
   */
  get geometry() {
    return this._geometry;
  }

  /**
   * 设置几何体
   * @param {THREE.BufferGeometry} value
   */
  set geometry(value) {
    this._geometry = value;
    this.node.geometry = value;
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
      this.excludeFromDepthNormal(this);
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.addWeather(data);
          // node可能是新的，导致node visible状态和proxy的不一样
          node.visible = data.visible ?? true;
          if (data.complete) data.complete(this);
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
    this.visible = jsonData.visible ?? true;
    this.app.objects.addObject(this); // 重新绑定node于该proxy
  }

  // 修改
  update(path, style) {
    this.node.update(path, style);
  }
}
