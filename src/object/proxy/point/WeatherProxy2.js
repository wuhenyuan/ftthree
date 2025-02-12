import BaseProxy from '../BaseProxy';
import snow1 from '../../../assets/texture/snowflake1.png';
import snow2 from '../../../assets/texture/snowflake2.png';
import snow3 from '../../../assets/texture/snowflake3.png';
import snow4 from '../../../assets/texture/snowflake4.png';
import snow5 from '../../../assets/texture/snowflake5.png';

export default class WeatherProxy extends BaseProxy {
  static type = 'Weather2';

  /**
   * @description 天气——雨、雪
   * @param {string} options.type - 天气类型
   * @param {number} options.globalWindSpeed - 全局风速
   * @param {number} options.globalWindDirection - 全局风向
   * @param {number} options.
   * @param app
   * @param params
   */
  constructor(app, params) {
    super(app, params);
    this.isWeather = true; // 标识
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

  get globalWindSpeed() {
    return this._globalWindSpeed;
  }

  set globalWindSpeed(value) {
    this._globalWindSpeed = value;
    this.node._globalWindSpeed = value;
  }

  get globalWindDirection() {
    return this._globalWindDirection;
  }

  set globalWindDirection(value) {
    this._globalWindDirection = value;
    this.node._globalWindDirection = value;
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
      const node = this.objects.createNode('weather2', data);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.addWeather(data);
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
      globalWindSpeed = 0,
      globalWindDirection = 0,
      snowStrength = 0,
      snowCoverStrength = 0,
      rainStrength = 0,
      rianCoverStrength = 0,
      lightningFrequency = 0
    } = data;
    const style = {
      weatherType,
      globalWindSpeed,
      globalWindDirection,
      snowStrength,
      snowCoverStrength,
      rainStrength,
      rianCoverStrength,
      lightningFrequency
    };
    this.style = style;

    this.activeCamera = this.app.activeCamera;
    this.material = [];
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
    switch (weatherType) {
      case 'rain':
        this.node.addRain();
        break;
      case 'snow':
        this.node.addSnow();
        break;
      default:
        break;
    }
  }

  updateWeather(jsonData) {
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
