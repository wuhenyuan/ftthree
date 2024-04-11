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

  // get type() {
  //   return this._type;
  // }

  // set type(value) {
  //   this._type = value;
  //   this.node.type = value;
  // }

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

  // get position() {
  //   return this._position;
  // }

  // set position(value) {
  //   this._position = value;
  //   this.node.position = value;
  // }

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

  get style() {
    return this._style;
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
      const node = this.objects.createNode('weather');
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.addWeather();
        }
      }
    }
  }

  addWeather() {
    // 初始化数值
    // this.data = {
    //   id: '111111111111111111122',
    //   name: '111111111111111111122',
    //   type: 'rain',
    //   count: 5000, // 数量
    //   area: 3000, // 范围
    //   speed: 0.2, // 粒子速度
    //   isThunder: true, // 是否打雷
    //   isCloud: true, // 是否多云
    //   size: 30, // 粒子大小
    //   position: [0, 1500, 0], // 粒子位置
    //   sizeAttenuation: true // 粒子是否随景深变换大小
    // };
    const {
      id,
      name,
      weatherType = 'rain',
      count,
      area,
      speed,
      isThunder,
      isCloud,
      size,
      sizeAttenuation
    } = this.data;
    const style = { count, area, speed, isThunder, isCloud, size, sizeAttenuation };
    this.type = weatherType;
    this.node.type = weatherType;
    this.style = style;

    // 创建smoke
    this.activeCamera = this.app.activeCamera;
    this.focus = [];
    this.material = [];
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
    const texturePath = this.texturePath[this.type];
    switch (this.type) {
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

  // 修改
  update(path, style) {
    this.node.update(path, style);
  }
}
