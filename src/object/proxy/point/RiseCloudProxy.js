import BaseProxy from '../BaseProxy';

export default class RiseCloudProxy extends BaseProxy {
  static type = 'RiseCloud';
  // todo: 检查参数描述的params是否是对应constructor的params
  /**
   * @description 上升粒子
   * @param {object} params - 参数
   * @param {string} params.name - 图层名称
   * @param {Array} params.position - 粒子组坐标
   * @param {number} params.count - 粒子数量
   * @param {Array} params.bounds - 粒子范围
   * @param {number} params.maxHeight - 粒子上升的最高高度
   * @param {number} params.minHeight - 粒子上升的最小高度
   * @param {number} params.height - 粒子最初高度
   * @param {number} params.size - 粒子比例大小
   * @param {number} params.speed - 粒子上升速度
   * @param {string} params.url - 粒子图片路径
   * @param {string} params.color - 粒子颜色
   */

  constructor(app, params) {
    super(app, params);
    this.isRiseCloud = true; // 标识
    this._removed = false;
    this._app = app;
  }

  get entities() {
    return this.node.entities;
  }

  set entities(value) {
    this.node.entities = value;
  }

  get color() {
    return this.node.color;
  }

  set color(value) {
    this.node.color = value;
  }

  get bounds() {
    return this.node.bounds;
  }

  set bounds(value) {
    this.node.bounds = value;
  }

  get minHeight() {
    return this.node.minHeight;
  }

  set minHeight(value) {
    this.node.minHeight = value;
  }

  get count() {
    return this.node.count;
  }

  set count(value) {
    this.node.count = value;
  }

  get maxHeight() {
    return this.node.maxHeight;
  }

  set maxHeight(value) {
    this.node.maxHeight = value;
  }

  get size() {
    return this.node.size;
  }

  set size(value) {
    this.node.size = value;
  }

  get speed() {
    return this.node.speed;
  }

  set speed(value) {
    this.node.speed = value;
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
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          // if (data.complete) data.complete(this);
          this.addRiseCloud();
          this.resetProperty('count', data);
          this.resetProperty('speed', data);
          this.resetProperty('maxHeight', data);
          this.resetProperty('minHeight', data);
          this.resetProperty('bounds', data);
          this.resetProperty('size', data);
          this.resetProperty('color', data);
        }
      }
    }
  }

  addRiseCloud() {
    const { name, id, position } = this.data;
    this.position = position;
    this.node.createPoint(this.data);
    // 注册动画
    this.app.animationManager.regist(`${name}Update_${id}`, this.updateAnimation.bind(this));
  }

  updateAnimation() {
    this.node.update();
  }

  update(data) {
    this.resetProperty('position', data);
    this.resetProperty('count', data);
    this.resetProperty('speed', data);
    this.resetProperty('maxHeight', data);
    this.resetProperty('minHeight', data);
    this.resetProperty('bounds', data);
    this.resetProperty('size', data);
    this.resetProperty('color', data);
  }
}
