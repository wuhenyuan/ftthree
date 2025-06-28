import BaseProxy from '../BaseProxy';

export default class SkyFlyLineProxy extends BaseProxy {
  static type = 'SkyFlyLine';
  /**
   * @description 上升飞线
   * @param {object} options - 飞线参数
   * @param {number} options.bounds - 飞线随机范围
   * @param {number} options.count - 单条飞线内的个数(speed)
   * @param {number} options.lineNum -随机飞线数量
   * @param {number} options.scale - 飞线大小
   * @param {number} options.height - 动画到达最高的高度
   * @param {Array} options.center - 整个飞线数组的中心坐标
   * @param {string} options.imgurl - 贴图相对路径
   */

  constructor(app, params) {
    super(app, params);
    this.isSkyFlyLine = true; // 标识
    this._removed = false;
    this._entities = [];
    this._numMap = [];
  }

  /**
   * 获取实体数组（通常为路径、点、Mesh 等对象）
   * @returns {Array} 实体数组
   */
  get entities() {
    return this.node.entities;
  }

  /**
   * 设置实体数组
   * @param {Array} value - 要设置的实体数组
   */
  set entities(value) {
    this.node.entities = value;
  }

  /**
   * 获取路径数量或线段数量
   * @returns {number} 路径条数
   */
  get lineNum() {
    return this.node.lineNum;
  }

  /**
   * 设置路径数量或线段数量
   * @param {number} value - 路径条数
   */
  set lineNum(value) {
    this.node.lineNum = value;
  }

  /**
   * 获取编号映射（可能用于颜色分类、统计等）
   * @returns {Object} 编号映射表
   */
  get numMap() {
    return this.node.numMap;
  }

  /**
   * 设置编号映射
   * @param {Object} value - 编号映射对象
   */
  set numMap(value) {
    this.node.numMap = value;
  }

  /**
   * 获取路径/实体集合的中心点坐标
   * @returns {number[]} 中心点坐标数组 [x, y, z]
   */
  get center() {
    return this.node.center;
  }

  /**
   * 设置中心点坐标
   * @param {number[]} value - 中心点坐标数组 [x, y, z]
   */
  set center(value) {
    this.node.center = value;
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
      this.excludeFromDepthNormal();
      if (node) {
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.node.app = this.app;
          this.addSkyFlyLine();
        }
      }
    }
  }

  addSkyFlyLine() {
    const { name, id } = this.data;
    const lineGroup = this.node.createLineGroup(this.data);
    this.entities.push(lineGroup);
    this.node.lineGroup = lineGroup;
    this.app.animationManager.regist(`${name}Update_${id}`, this.updateAnimate.bind(this));
  }

  updateAnimate() {
    if (this.numMap && this.numMap.length === this.lineNum) {
      for (let i = 0; i < this.lineNum; i++) {
        const timeL = new Date().getTime() * 0.0002;
        this.numMap[i].offset.y = -(timeL * this.numMap[i].repeat.y) % 1;
      }
    }
  }

  update(data) {
    this.node.update(data);
  }
}
