import BaseProxy from './BaseProxy';

export default class TwinRunnerProxy extends BaseProxy {
  static type = 'TwinRunner';

  constructor(app, params) {
    super(app, params);
    this.isTwinRunner = true;
    this._removed = false;
    this._maxCount = 8;
    this._twinId = '';
    this._count = 0;
    this._boxVisible = true; // 是否显示箱子
  }

  // 孪生id
  get twinId() {
    return this._twinId;
  }

  set twinId(value) {
    this._twinId = value;
  }

  get boxVisible() {
    return this._boxVisible;
  }

  set boxVisible(value) {
    this._boxVisible = value;
    if (this.node._boxInstance) this.node._boxInstance.visible = value;
  }

  get maxCount() {
    return this._maxCount;
  }

  set maxCount(value) {
    this._maxCount = value;
    // this.node.maxCount = value;
    if (this.node.maxCount) {
      this.node.setMaxCount(value);
    }
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
    // this.node.count = value;
  }

  /**
   *  序列化方法
   */
  serialize() {}

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    // super.deserialize(data);
    // this.maxCount = data.maxCount;
    // this.count = data.count;
    // this.twinId = data.twinId;
    // this.node.init(data);
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        super.deserialize(data);
        this.maxCount = data.maxCount;
        this.count = data.count;
        this.twinId = data.twinId;
        this.node.init(data);
      }
    }
  }

  /**
   * @description 克隆对象
   * @param source
   * @param {object} params - 参数
   */
  copy(source) {
    super.copy(source);
    super.deserialize(source);
    return this;
  }

  pickOunt() {
    if (this.node) {
      this.node.pickOut();
    }
  }
}
