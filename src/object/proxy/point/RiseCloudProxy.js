import {
  Sprite,
} from 'three';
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
   * @param {number} params.scale - 粒子比例大小
   * @param {number} params.speed - 粒子上升速度
   * @param {string} params.url - 粒子图片路径
   * @param {string} params.color - 粒子颜色
   */

  constructor(app, params) {
    super(app, params);
    this.isRiseCloudProxy = true; // 标识
    this._removed = false;
    this._entities = [];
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

  get height() {
    return this.node.height;
  }

  set height(value) {
    this.node.height = value;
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
  
  get spriteScale() {
    return this.node.spriteScale;
  }

  set spriteScale(value) {
    this.node.spriteScale = value;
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
          this.node.app = this._app;
          this.addRiseCloud();
        }
      }
    }
  }

  addRiseCloud() {
    const { name, id, count, position, color, bounds, maxHeight, height, scale, speed } = this.data;
    this.count = count;
    this.position = position;
    this.color = color;
    this.bounds = bounds;
    this.maxHeight = maxHeight;
    this.height = height;
    this.spriteScale = scale;
    this.speed = speed;
    const lineGroup = this.node.creatSpriteGroup();
    this.entities.push(lineGroup);
    this.node.lineGroup = lineGroup;
    // 注册动画
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  update() {
    if(!this.entities[0]) return;
    this.entities[0].traverse(item => {
      if (item instanceof Sprite) {
        const curitem = item;
        if (curitem.position.y > curitem.maxheight) {
          this.node.resetPosition(curitem);
          curitem.material.color = this.node.setColorByTime(0);
        } else {
          curitem.translateY(27 * (this.speed / 1000)); // 速度
          curitem.material.color = this.node.setColorByTime(
            (curitem.position.y - this.height) / (curitem.maxheight - this.height)
          );
        }
      }
    });      
  }
}
