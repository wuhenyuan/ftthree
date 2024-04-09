import {
  Group,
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
  }

  get entities() {
    return this._entities;
  }

  set entities(value) {
    this._entities = value;
    this.node.entities = value;
  }

  get color() {
    return this._color;
  }

  set color(value) {
    this._color = value;
    this.node.color = value;
  }

  get bounds() {
    return this._bounds;
  }

  set bounds(value) {
    this._bounds = value;
    this.node.bounds = value;
  }

  get height() {
    return this._height;
  }

  set height(value) {
    this._height = value;
    this.node.height = value;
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
    const lineGroup = new Group();
    // toCheck: renderOrder
    lineGroup.renderOrder = this.node.renderOrder;
    lineGroup.position.set(...this.position);
    const materialC = this.node.getSpriteMaterial();
    for (let i = 0; i < this.count; i += 1) {
      const [x1, y1, x2, y2] = this.bounds;
      const positionx = this.node.randomNum(x1, x2, 6);
      const positiony = this.node.randomNum(y1, y2, 6);
      const sprite = new Sprite(materialC.clone());
      const currentHeight = Math.random() * (this.maxHeight - this.height) + this.height;
      sprite.position.set(positionx, currentHeight, positiony);
      sprite.maxheight = this.maxHeight;
      sprite.scale.set(this.spriteScale, this.spriteScale, this.spriteScale);
      lineGroup.add(sprite);
    }
    this.entities.push(lineGroup);
    this.node.lineGroup = lineGroup;
    // 注册动画
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  update() {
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
