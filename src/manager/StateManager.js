import AnimationMixin from './AnimationMixin';

export default class StateManager extends AnimationMixin {
  constructor(app) {
    super(app);

    this.isStateManager = true;
  }

  /**
   * @description 创建状态动画
   * @param {String} name - 动画名称
   * @param {String} id - 动画id
   * @param {Array<object>} tracks - 设置动画跟踪轨迹
   */
  create(name, id, tracks, states) {
    return super.create(name, id, tracks, states);
  }

  update() {}
}
