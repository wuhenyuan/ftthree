import BaseProxy from './BaseProxy';

export default class PeriodictableProxy extends BaseProxy {
  static type = 'Periodictable';
  /**
   * @description 图片列表
   * @param {object} params - 参数
   * @param {string} params.name - 图层名称
   * @param {Array} params.images - 图片数据列表
   * @param {number} params.offsetX - 图层X偏移值
   * @param {number} params.offsetY - 图层Y偏移值
   * @param {number} params.rows -行数
   * @param {number} params.imageWidth -图片宽度
   * @param {number} params.imageHeight -图片高度
   * @param {number} params.duration -动画过渡时间
   */

  constructor(app, params) {
    super(app, params);
    this.isPeriodictable = true; // 标识
    this._removed = false;
    this._app = app;
  }

  get data() {
    return this._data;
  }

  set data(data) {
    this._data = data;
    this.update(data);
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
        }
      }
    }
  }

  update(data) {
    this.node.update(data);
  }

  remove() {
    this.node.dispose();
  }
}
