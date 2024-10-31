import { BaseUtils } from '../../../utils';
import EffectProxy from '../EffectProxy';

export default class SmogProxy extends EffectProxy {
  static type = 'Smog';

  constructor(app, params) {
    super(app, params);
    this.isSmog = true; // 标识
    this.isPoint = true;
    this._removed = false;

    this._color = null; // 设置颜色
    this._luminance = null; // 亮度
    this._opacity = null; // 不透明度
    this._size = null; // 尺寸
    this._rotationY = null; // y旋转角度
    this._speed = null; // 速度
    this._path = null; // 生成的轨迹点

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this.applyUpate();
  }

  /**
   * @description 设置/获取物体颜色
   * @param {string|number|Color} value -物体颜色
   */
  set color(value) {
    if (value === this._color) return;
    const c = BaseUtils.parseColor(value, this.app.renderer.outputColorSpace);
    this._color = value;
    this.node.setColor(c);
  }

  get color() {
    return this._color;
  }

  /**
   * @description 设置/获取亮度
   * @param {number} value -亮度
   */
  set luminance(value) {
    if (
      value === this._luminance ||
      !(BaseUtils.isNumber(value) || BaseUtils.isNumberString(value))
    )
      return;
    this._luminance = value;
    this.node.setLuminance(value);
  }

  get luminance() {
    return this._luminance;
  }

  /**
   * @description 设置/获取不透明度
   * @param {number} value -不透明度
   */
  set opacity(value) {
    if (value === this._opacity || !(BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)))
      return;
    this._opacity = value;
    this.node.setOpacity(value);
  }

  get opacity() {
    return this._opacity;
  }

  /**
   * @description 设置/获取尺寸百分比
   * @param {number} value -尺寸
   */
  set size(value) {
    if (value === this._size || !(BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)))
      return;
    this._size = value;
    this.node.setSize(value);
  }

  get size() {
    return this._size;
  }

  /**
   * @description 设置/获取尺寸百分比
   * @param {number} value -尺寸
   */
  set path(value) {
    if (value === this._path || !BaseUtils.isArray(value)) return;
    this._path = value;
    this.node.setPath(value, this.size, this.rotationY);
  }

  get path() {
    return this._path;
  }

  /**
   * @description 设置/获取y轴旋转
   * @param {number} value -y轴旋转角度
   */
  set rotationY(value) {
    if (
      value === this._rotationY ||
      !(BaseUtils.isNumber(value) || BaseUtils.isNumberString(value))
    )
      return;
    this._rotationY = value;
    this.node.setRotationY(value);
  }

  get rotationY() {
    return this._rotationY;
  }

  /**
   * @description 设置/获取y轴旋转
   * @param {number} value -y轴旋转角度
   */
  set speed(value) {
    if (value === this._speed || !(BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)))
      return;
    this._speed = value;
    this.node.setSpeed(value);
  }

  get speed() {
    return this._speed;
  }

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    this.createNode(data);

    const { scene } = await this.app.loader.load(
      `${
        this.app.publicPath ? `${this.app.publicPath}version-test` : './assets'
      }/assets/scene/tempModel/烟雾.glb`
    );
    this.node.setGeometry(scene.children[0].geometry);
    if (!scene.children[0].geometry._signScale) {
      scene.children[0].geometry.scale(0.02, 0.02, 0.02);
      scene.children[0].geometry._signScale = true;
    }

    // if (data.path && data.path.length) {
    //   this.node.setPath(data.path);
    // }
    super.deserialize(data);
    if (this.node) {
      this.resetProperty('path', data);
      this.resetProperty('color', data);
      this.resetProperty('luminance', data);
      this.resetProperty('opacity', data);
      this.resetProperty('size', data);
      this.resetProperty('rotationY', data);
      this.resetProperty('speed', data);
    }
  }

  applyUpate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.app.animationManager.regist(this.animationKey, (delta, time) => {
        if (!this.node || !this.node.parent || !this.node.visible) return;
        this.node.onUpdate(delta, time);
      });
    }
  }
}
