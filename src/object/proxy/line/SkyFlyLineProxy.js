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
    this.isSkyFlyLineProxy = true; // 标识
    this._removed = false;
    this._entities = [];
    this._numMap = [];
  }

  get entities() {
    return this.node.entities;
  }

  set entities(value) {
    this.node.entities = value;
  }

  get lineNum() {
    return this.node.lineNum;
  }

  set lineNum(value) {
    this.node.lineNum = value;
  }

  get numMap() {
    return this.node.numMap;
  }

  set numMap(value) {
    this.node.numMap = value;
  }

  get center() {
    return this.node.center;
  }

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
    const { name, id, center } = this.data;
    this.center = center;
    const lineGroup = this.node.createLineGroup(this.data);
    lineGroup.position.set(...this.center);
    this.entities.push(lineGroup);
    this.node.lineGroup = lineGroup;
    this.app.animationManager.regist(`${name}Update_${id}`, this.updateAnimate.bind(this));
  }

  updateAnimate() {
    if(this.numMap && this.numMap.length === this.lineNum) {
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
