import { PCFSoftShadowMap } from 'three';

/**
 * 阴影管理系统
 * @description 管理场景阴影的渲染策略、更新频率和资源释放
 * @property {number} refreshRate 阴影贴图更新频率（0=仅渲染一次，1=每帧更新，2=每两帧更新...）
 */
class ShadowManager {
  /**
   * 创建阴影管理器实例
   * @param {Object} app - 主应用对象
   * @param {THREE.WebGLRenderer} app.renderer - Three.js渲染器实例
   * @param {Object} app.animationManager - 动画管理器
   */
  constructor(app) {
    this.app = app;
    this.renderer = this.app.renderer;
    this.enabled = true;
    this.refreshRate = 1; // 0只渲染一次 1一帧刷新一次 2两帧刷新一次.....
    this.currentRefreshId = 0;
    this.renderer.shadowMap.autoUpdate = false;

    this.app.animationManager.regist('updateShadowMap', () => {
      if (this.shouldUpdate()) {
        this.needsUpdate = true;
      }
    });
  }

  set needsUpdate(value) {
    this.renderer.shadowMap.needsUpdate = !!value;
  }

  get needsUpdate() {
    return this.renderer.shadowMap.needsUpdate;
  }

  /**
   * 设置阴影系统启用状态
   * @param {boolean} value - 是否启用阴影
   * @sideeffect 自动切换渲染器shadowMap状态并清空阴影贴图
   */
  setEnabled(value) {
    this.enabled = value;
    if (this.renderer) {
      this.renderer.shadowMap.enabled = this.enabled;
      this.renderer.shadowMap.type = PCFSoftShadowMap;
    }
    // 防止关闭阴影状态调用render函数重新开启无效
    if (value && this.app.renderCamera) {
      this.renderer.render(this.app.scene, this.app.activeCamera);
      // 防止开启泛光切换阴影时候闪烁
      this.app.EffectManager.composer.render();
    }
    this.clearShadow();
  }

  /**
   * 强制清空所有阴影贴图
   * @description 遍历场景中所有光源的阴影贴图并执行清空操作
   * @performance 涉及渲染目标切换，建议在非动画循环中调用
   */
  clearShadow() {
    if (!this.enabled) {
      const lights = this.app?.objectManger?.lightLayer?.children;
      const _renderer = this.app.renderer;
      if (lights) {
        const currentRenderTarget = _renderer.getRenderTarget();
        const activeCubeFace = _renderer.getActiveCubeFace();
        const activeMipmapLevel = _renderer.getActiveMipmapLevel();
        lights.forEach(el => {
          if (el.isLight && el.castShadow && el.shadow) {
            _renderer.setRenderTarget(el.shadow.map);
            _renderer.clear();
          }
        });
        _renderer.setRenderTarget(currentRenderTarget, activeCubeFace, activeMipmapLevel);
      }
      // 兼容太阳光阴影
      if (this.app?.sky?.sunLight.node && this.app.sky.sunLight.node.castShadow) {
        _renderer.setRenderTarget(this.app.sky.sunLight.node.shadow.map);
        _renderer.clear();
      }
    }
  }

  /**
   * 判断当前是否需要更新阴影贴图
   * @returns {boolean} 根据refreshRate返回更新决策
   * @example
   * refreshRate=1 → 每帧返回true
   * refreshRate=2 → 每两帧返回true
   */
  shouldUpdate() {
    if (this.currentRefreshId === -1) {
      this.currentRefreshId = 1;
      return true;
    }

    if (this.refreshRate === this.currentRefreshId) {
      this.currentRefreshId = 0;
      return true;
    }

    this.currentRefreshId++;
    return false;
  }

  /**
   * 强制重置更新计数器
   * @description 使下一帧必定更新阴影贴图
   */
  resetRefreshCounter() {
    this.currentRefreshId = -1;
  }

  /** @returns {boolean} 当前阴影系统启用状态 */
  get enabled() {
    return this._enabled;
  }

  /**
   * @param {boolean} state - 设置阴影系统启用状态
   * @description 会自动调用clearShadow方法
   */
  set enabled(state) {
    this._enabled = !!state;
  }

  /** @returns {number} 当前阴影更新频率值 */
  get refreshRate() {
    return this._refreshRate;
  }

  /**
   * 设置阴影贴图更新频率
   * @param {number} value - 更新间隔帧数
   * @example
   * 0 = 仅初始化时渲染一次
   * 1 = 每帧更新（默认）
   * 2 = 每两帧更新
   */
  set refreshRate(value) {
    this._refreshRate = value;
    this.resetRefreshCounter();
  }
}

export default ShadowManager;
