import { GodRaysEffect } from 'postprocessing';
import { MeshBasicMaterial, Mesh, IcosahedronGeometry } from 'three';

export default class GlobalGodRayEffect extends GodRaysEffect {
  constructor(scene, camera, opts) {
    // Sun
    const sun = new Mesh(
      new IcosahedronGeometry(1, 3),
      new MeshBasicMaterial({
        color: opts.color ?? 0xffddaa,
        transparent: true,
        fog: false
      })
    );
    sun.frustumCulled = false;
    const radius = opts.radius ?? 40;
    sun.scale.setScalar(radius);
    sun.matrixAutoUpdate = false;
    sun.position.set(...opts.position);
    sun.updateMatrix();
    super(camera, sun, opts);
    this.sun = sun;
    this.opacity = opts.opacity;
    this.color = opts.color;
  }

  /**
   * 设置光晕模糊强度
   * @param {number} value - 模糊强度等级 (0-5)
   * @description 0=不模糊，5=最大模糊
   * @performance 高模糊等级会增加渲染耗时
   */
  set blurriness(value) {
    this.blurPass.kernelSize = value;
  }

  /**
   * 设置体积光分辨率缩放比
   * @param {number} val - 分辨率比例 (0.1-1.0)
   * @example 0.5=使用50%分辨率
   * @warning 过低值会导致光效边缘闪烁
   */
  set resolutionScale(val) {
    this.resolution.scale = val;
  }

  /**
   * 设置光源可见半径
   * @param {number} val - 半径值（世界单位）
   * @description 控制光源视觉大小（不影响实际照射范围）
   */
  set radius(val) {
    if (this.sun.scale.x === val) return;
    this.sun.scale.setScalar(val);
  }

  /**
   * 设置体积光线密度
   * @param {number} val - 密度系数 (0.5-2.0)
   * @note 高密度需要配合增加samples采样数
   */
  set density(val) {
    this.godRaysMaterial.density = val;
  }

  /**
   * 设置光线能量衰减速率
   * @param {number} val - 衰减系数 (0.9-0.999)
   * @description 值越接近1衰减越慢
   */
  set decay(val) {
    this.godRaysMaterial.decay = val;
  }

  /**
   * 设置光线能量权重
   * @param {number} val - 权重值 (0.1-1.0)
   * @relation 与density参数共同影响总亮度
   */
  set weight(val) {
    this.godRaysMaterial.weigh = val;
  }

  /**
   * 设置体积光最终曝光值
   * @param {number} val - 曝光强度 (0.0-5.0)
   * @description 控制整体亮度强度
   */
  set exposure(val) {
    this.godRaysMaterial.exposure = val;
  }

  /**
   * 设置最大亮度限制
   * @param {number} val - 亮度上限 (0.5-3.0)
   * @description 防止过曝失去细节
   */
  set clampMax(val) {
    this.godRaysMaterial.maxIntensity = val;
  }

  /**
   * 设置体积光不透明度
   * @param {number} val - 不透明度 (0.0-1.0)
   * @animation 支持动态调整实现淡入淡出
   */
  set opacity(val) {
    this.blendMode.opacity.value = val;
  }

  /**
   * 设置混合模式
   * @param {BlendFunction} value - 混合模式枚举值
   * @see BlendFunction
   */
  set blendFunction(value) {
    this.blendMode.blendFunction = value;
  }

  /**
   * 设置体积光颜色
   * @param {string|number|Color} value - 光源颜色
   * @example '#ff8800' / 0xff8800 / new Color(1,0.5,0)
   */
  set color(value) {
    this.lightSource.material.color.set(value).convertSRGBToLinear();
  }

  /**
   * 更新效果参数
   * @param {THREE.WebGLRenderer} renderer - 渲染器实例
   * @param {THREE.WebGLRenderTarget} inputBuffer - 输入缓冲区
   * @param {number} deltaTime - 增量时间（毫秒）
   */
  update(renderer, inputBuffer, deltaTime) {
    super.update(renderer, inputBuffer, deltaTime);
  }

  /**
   * 设置光源世界坐标
   * @param {number[]} position - 三维坐标数组[x,y,z]
   * @performance 坐标变化后需要重算阴影贴图
   */
  set sunPosition(position) {
    const oldPosition = this.sun.position;
    if (
      oldPosition.x === position.x &&
      oldPosition.y === position.y &&
      oldPosition.z === position.z
    ) {
      return;
    }

    this.sun.position.set(...position);
    this.sun.updateMatrix();
  }
}
