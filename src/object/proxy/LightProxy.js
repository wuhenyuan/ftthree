import BaseProxy from './BaseProxy';

export default class LightProxy extends BaseProxy {
  static type = 'Light';

  constructor(app, params) {
    super(app, params);
    this._removed = false;
    this.color = null;
    this.intensity = 1;
    this.distance = 1;
    this.angle = Math.PI / 3;
    this.penumbra = 0;
    this.decay = 1;
    this.skyColor = null;
    this.groundColor = null;
    this.castShadow = false;
    this.mapSize = [1024, 1024];
    this.near = 1;
    this.far = 2000;
    this.bias = -0.000125;
    this.radius = 2;
    this.focus = 1;
  }

  

  /**
   *  序列化方法
   */
  serialize() {} //

  set node(value) {
    this._node = value;
  }

  get node() {
    return this._node;
  }

  set color(value) {
    this.object.color = value;
    this._color = value;
  }

  get color() {
    return this.object.color;
  }

  set intensity(value) {
    this.object.intensity = value;
    this._intensity = value;
  }

  get intensity() {
    return this.object.intensity;
  }
}
