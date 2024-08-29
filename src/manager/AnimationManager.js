class AnimationManager {
  /**
   **
   *
   * @description 全局动画管理器
   */
  constructor() {
    this.animationHandlers = [];
    this.isRunning = true;
    this.raf = null;
  }

  /**
   * @param {number} dt - 每一帧运行的时间
   * @param {number} time - 运行的总时间
   * 
   */
  // eslint-disable-next-line consistent-return
  excute(dt, time) {
    const l = this;
    if (l.isRunning && l.animationHandlers.length > 0) {
      for (let d = 0; d < l.animationHandlers.length; d++) {
        if (l.animationHandlers[d].executable) l.animationHandlers[d].func(dt, time);
      }
    }
  }

  run() {
    this.isRunning = true;
  }

  /**
   *
   **
   *
   * @description 动画注册
   * @param {*} name - 动画名字
   * @param {*} func - 执行动画的方法
   * @returns {Array}动画数组
   * @example
   * this.viewer.animationManager.regist(''.concat('electricShield', 'Update_').concat(this.id),this.update.bind(this));
   */
  regist(name, func) {
    if (
      Object.prototype.toString.call(name) !== '[object String]' ||
      Object.prototype.toString.call(func) !== '[object Function]'
    )
      return false;
    for (let e = 0; e < this.animationHandlers.length; e++) {
      if (this.animationHandlers[e].name === name) return false;
    }
    const params = {
      name,
      func,
      executable: true
    };
    return this.animationHandlers.push(params);
  }

  unshift(name, func) {
    if (
      Object.prototype.toString.call(name) !== '[object String]' ||
      Object.prototype.toString.call(func) !== '[object Function]'
    )
      return false;
    for (let e = 0; e < this.animationHandlers.length; e++)
      if (this.animationHandlers[e].name === name) return false;
    const params = {
      name,
      func,
      executable: true
    };
    return this.animationHandlers.unshift(params);
  }

  /**
   *
   **
   *
   * @description 取消动画的注册
   * @param {*} name - 动画名称
   * @returns {boolean}  false
   * @example
   * this.viewer.animationManager.unload(''.concat('electricShield', 'Update_').concat(this.id));
   */
  unload(name) {
    for (let t = 0; t < this.animationHandlers.length; t++) {
      if (this.animationHandlers[t].name === name) {
        return this.animationHandlers.splice(t, 1);
      }
    }
    return false;
  }

  /**
   *
   **
   *
   * @description 暂停动画
   * @param {*} name - 动画名称
   * @returns {boolean}  false
   */
  pause(name) {
    for (let t = 0; t < this.animationHandlers.length; t++)
      if (this.animationHandlers[t].name === name) {
        this.animationHandlers[t].executable = false;
      }
    return false;
  }

  /**
   *
   **
   *
   * @description 恢复动画
   * @param {*} name - 动画名称
   * @returns {boolean}  true
   */
  resume(name) {
    for (let t = 0; t < this.animationHandlers.length; t++)
      if (this.animationHandlers[t].name === name) {
        this.animationHandlers[t].executable = true;
      }
    return true;
  }

  // eslint-disable-next-line consistent-return
  destroy() {
    for (let t = 0; t < this.animationHandlers.length; t++) {
        this.animationHandlers.splice(t, 1);
    }
    this.animationHandlers = [];
    this.isRunning = true;
    this.raf = null;
  }
}

export default AnimationManager;
