import { SelectiveBloomEffect } from 'postprocessing';

/**
 * 定制化泛光效果（基于选择性泛光扩展）
 * @extends SelectiveBloomEffect
 * @description 支持背景过滤、动态参数调整，优化性能表现
 */
class UnRealBloomEffect extends SelectiveBloomEffect {
  /**
   * 创建自定义泛光效果实例
   * @param {THREE.Scene} scene - 目标场景
   * @param {THREE.Camera[]} cameras - 相机数组
   * @param {Object} opts - 配置参数
   * @param {number} [opts.strength=1] - 泛光强度系数
   * @param {number} [opts.radius=0] - 散射半径
   * @param {number} [opts.threshold=0.2] - 亮度触发阈值
   * @example
   * new UnRealBloomEffect(scene, [camera], { strength: 1.5, radius: 0.8 })
   */
  constructor(scene, cameras, opts) {
    super(scene, cameras, opts);
    this.name = 'bloom';
    this.strength = opts.strength || 1;
    this.radius = opts.radius || 0;
    this.threshold = opts.threshold || 0.2;
    this.mipmapBlurPass.levels = 1;
    this.ignoreBackground = true; // 忽略背景的泛光
    this.inverted = false;
    this.enabled = false;
    this.luminancePass.enabled = true;
    // this.blendMode.opacity.value = 0.4;
  }

  /** @param {boolean} value - 启用/禁用效果 */
  set enabled(value) {
    this._enabld = value;
  }

  /** @returns {boolean} 当前效果启用状态 */
  get enabled() {
    return this._enabld;
  }

  /**
   * 设置泛光强度
   * @param {number} value - 强度系数（0.0-5.0）
   * @description 实际映射到父类的intensity属性
   */
  set strength(value) {
    this.intensity = value;
  }

  /** @returns {number} 当前泛光强度值 */
  get strength() {
    return this.intensity;
  }

  /**
   * 设置散射半径
   * @param {number} value - 散射范围（0.0-2.0）
   * @description 控制光晕扩散程度
   */
  set radius(value) {
    this.mipmapBlurPass.radius = value;
  }

  /** @returns {number} 当前散射半径值 */
  get radius() {
    return this.mipmapBlurPass.radius;
  }

  /**
   * 设置亮度阈值
   * @param {number} value - 触发泛光的最小亮度（0.0-1.0）
   * @description 高于此值的区域会产生泛光
   */
  set threshold(value) {
    this.luminanceMaterial.threshold = value;
  }

  /** @returns {number} 当前亮度阈值 */
  get threshold() {
    return this.luminanceMaterial.threshold;
  }
}

export default UnRealBloomEffect;
