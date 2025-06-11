import BaseProxy from './BaseProxy';
import AnimationQueue from '../../animation/AimationQueue';

export default class TwinRunnerProxy extends BaseProxy {
  static type = 'TwinRunner';

  constructor(app, params) {
    super(app, params);
    this.isTwinRunner = true;
    this._removed = false;
    this._maxCount = 8;
    this._size = 1;
    this._twinId = '';
    this._count = 0;
    this._duration = 1500; // 平台移动时间
    this._boxVisible = true; // 是否显示箱子
    this.queue = new AnimationQueue();
  }

  // 孪生id
  get twinId() {
    return this._twinId;
  }

  set twinId(value) {
    this._twinId = value;
    this.node.twinId = value;
  }

  get duration() {
    return this._duration;
  }

  set duration(value) {
    this._duration = value;
    this.node.duration = value * 1000;
  }

  get boxVisible() {
    return this._boxVisible;
  }

  set boxVisible(value) {
    this._boxVisible = value;
    if (this.node._boxInstance) {
      this.node.boxVisible = value;
      this.node._boxInstance.visible = value;
    }
  }

  get maxCount() {
    return this._maxCount;
  }

  set maxCount(value) {
    this._maxCount = value;
    if (this.node._boxInstance) this.node.setMaxCount(value);
  }

  get count() {
    return this._count;
  }

  set count(value) {
    this._count = value;
    if (this.node._boxInstance) this.node.totalCount = value;
  }

  get size() {
    return this._size;
  }

  set size(value) {
    this._size = value;
    this.node.boxSize = value * 0.1;
    if (this.node._boxInstance) this.node.updataGemoetry();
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
    if (!this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        super.deserialize(data);
        this.maxCount = data.maxCount;
        this.duration = data.duration;
        this.count = data.count;
        this.size = data.size;
        this.boxVisible = data.boxVisible;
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

  pickOut() {
    if (this.node) this.queue.add(() => this.node.pickOut());
  }
}
