/**
 * Three.js 渲染分辨率独立设置工具
 * 允许单独调整渲染分辨率而不影响画布显示尺寸
 */

class RenderResolution {
  /**
   * 初始化分辨率控制器
   *
   * @param {THREE.WebGLRenderer} renderer - Three.js渲染器实例
   * @param {HTMLElement} container - 包含画布的DOM元素
   */
  constructor(renderer, container) {
    this.renderer = renderer;
    this.container = container;
    this._resolutionScale = 1.0;
    this._pixelRatio = window.devicePixelRatio || 1;
  }

  /**
   * 设置分辨率缩放比例
   *
   * @param {number} scale - 分辨率缩放比例 (0.5 = 50%, 1.0 = 100%, 2.0 = 200%等)
   */
  setResolutionScale(scale) {
    this._resolutionScale = Math.max(0.1, scale);
    this.updateRenderSize();
  }

  /**
   * 获取当前分辨率缩放比例
   *
   * @returns {number} 当前分辨率缩放比例
   */
  getResolutionScale() {
    return this._resolutionScale;
  }

  /**
   * 更新渲染器尺寸
   */
  updateRenderSize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    // 设置画布显示尺寸（不影响分辨率）
    this.renderer.domElement.style.width = `${width}px`;
    this.renderer.domElement.style.height = `${height}px`;

    // 设置实际渲染分辨率
    const renderWidth = Math.floor(width * this._resolutionScale);
    const renderHeight = Math.floor(height * this._resolutionScale);
    this.renderer.setSize(renderWidth, renderHeight, false);
    this.renderer.setPixelRatio(this._pixelRatio * this._resolutionScale);
  }

  /**
   * 处理窗口大小变化
   */
  handleResize() {
    this.updateRenderSize();
  }
}
