import { PCFSoftShadowMap } from 'three';
// 阴影管理
class ShadowManager {
  constructor(app) {
    this.app = app;
    this.renderer = this.app.renderer;
    this.enabled = true;
    this.refreshRate = 1; // 0只渲染一次 1一帧刷新一次 2两帧刷新一次.....
    this.currentRefreshId = 0;
    this.renderer.shadowMap.autoUpdate = false;

    this.app.animationManager.regist(
      'updateShadowMap',
      () => {
        if (this.shouldUpdate()) {
          this.renderer.shadowMap.needsUpdate = true;
        }
      }
    );
  }

  setEnabled(value) {
    this.enabled = value;
    if (this.renderer) {
      this.renderer.shadowMap.enabled = this.enabled;
      this.renderer.shadowMap.type = PCFSoftShadowMap;
    }
    this.clearShadow();
  }

  clearShadow() {
    if (!this.enabled) {
      const lights = this.app?.objectManger?.lightLayer?.children;
      if (lights) {
        const _renderer = this.app.renderer;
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
    }
  }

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

  resetRefreshCounter() {
    this.currentRefreshId = -1;
  }

  get enabled() {
    return this._enabled;
  }

  set enabled(state) {
    this._enabled = !!state;
  }

  get refreshRate() {
    return this._refreshRate;
  }

  set refreshRate(value) {
    this._refreshRate = value;
    this.resetRefreshCounter();
  }
}

export default ShadowManager;
