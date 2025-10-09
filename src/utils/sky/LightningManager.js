import { Vector3 } from 'three';

// 零向量，用于重置闪电位置
const zero = new Vector3();

/**
 * 云到云闪电类
 * 用于模拟天空中的闪电效果，包括位置、强度和时间控制
 */
class LightningToCloud {
  // 静态配置参数
  static lifeTime = 3; // 闪电生命周期：3秒
  static lightningTime = 0.1; // 单次闪光持续时间：0.1秒
  static maxLightningInitRange = 1e4; // 闪电生成最大距离：10000单位
  static minLightningInitRange = 5e3; // 闪电生成最小距离：5000单位
  static lightningRange = 5e3; // 闪电影响范围：5000单位
  
  /**
   * 构造函数
   * @param {LightningManager} lightningManager - 闪电管理器实例
   * @param {number} index - 闪电索引（用于在数组中标识此闪电）
   */
  constructor(lightningManager, index) {
    this.lightningCenterTimes = []; // 存储每次闪光的中心时间点
    this.lightningStrength = 0; // 当前闪电强度
    this.lightningPosition = new Vector3(); // 闪电位置
    this._isEnabled = false; // 是否启用状态
    this._lightningManager = lightningManager; // 引用闪电管理器
    this._index = index; // 闪电索引
    this._flashUpdateKey = null; // 动画管理器中的更新键值
    
    // 初始化云层闪电数据
    this._lightningManager.updateCCLightningPosition(this._index, this.lightningPosition);
    this._lightningManager.updateCCLightningRange(this._index, LightningToCloud.lightningRange);
    this._lightningManager.updateCCLightningStrength(this._index, 0); // 初始强度为0（不可见）
  }
  /**
   * 启动闪电效果
   * 计算闪电位置、闪光时间序列，并启动动画循环
   */
  start() {
    var g, v, y;
    // 如果已经启用，则不重复启动
    if (this._isEnabled) return;
    this._isEnabled = true; // 标记为启用状态
    
    // 获取场景和相机
    const { scene, app } = this._lightningManager;
    const fallbackScene = app?.scene;
    const activeScene = scene ?? fallbackScene;
    const camera =
      activeScene?.activeCamera ?? app?.activeCamera ?? app?.camera ?? fallbackScene?.activeCamera;

    // 未找到可用的场景或相机时直接退出
    if (!activeScene || !camera || !camera.position) {
      this._isEnabled = false;
      return;
    }

    const cameraPosition = camera.position;
    
    // 计算随机角度（相对于相机视角）
    // 如果相机有alpha属性（如ArcRotateCamera），使用alpha + PI
    // 否则使用相机rotation.y（如果存在）
    // 最后添加±90度的随机偏移
    const randomAngle =
      (camera.alpha
        ? camera.alpha + Math.PI
        : (y = (v = camera.rotation) == null ? void 0 : v.y) != null
        ? y
        : 0) +
      Math.PI * (Math.random() - 0.5);
    
    // 计算距离相机的随机距离（5000-10000单位之间）
    let n =
      LightningToCloud.minLightningInitRange +
      Math.random() *
        (LightningToCloud.maxLightningInitRange - LightningToCloud.minLightningInitRange);
    
    // 根据角度和距离计算闪电的X、Z坐标（围绕相机的圆形区域）
    let o = Math.cos(randomAngle) * n + cameraPosition.x;
    let d = Math.sin(randomAngle) * n + cameraPosition.z;
    
    // 设置闪电位置（Y坐标设置在云层最低高度+500的位置）
    this.lightningPosition = new Vector3(
      o,
      this._lightningManager.cloud.lowestCloudAltitude + 500,
      d
    );
    
    // 更新云层中的闪电位置和范围
    this._lightningManager.updateCCLightningPosition(this._index, this.lightningPosition);
    this._lightningManager.updateCCLightningRange(this._index, LightningToCloud.lightningRange);
    // 计算闪光次数（2-3次之间，但不超过生命周期允许的最大次数30次）
    let flashTime =
      2 +
      Math.min(
        Math.ceil(Math.random() * 3), // 随机增加0-3次
        Math.floor(LightningToCloud.lifeTime / LightningToCloud.lightningTime) // 最多30次
      );
    
    // 计算闪光之间的时间间隔
    let percent = (LightningToCloud.lifeTime - LightningToCloud.lightningTime) / flashTime;
    
    // 存储每次闪光的强度系数
    let coefficients = [];
    
    // 为每次闪光生成时间点和强度系数
    for (let i = 0; i < flashTime; i++) {
      // 计算闪光中心时间点
      // 基础时间 + 随机偏移，使闪光分布在整个生命周期内
      let lightCenterTime =
        (i + 0.5) * LightningToCloud.lightningTime + (i + Math.random()) * percent;
      this.lightningCenterTimes.push(lightCenterTime);
      
      // 生成强度系数（2.0 - 2.4之间），用于调节每次闪光的亮度
      coefficients.push(2 + 0.4 * Math.random());
    }
    
    // 触发地面闪电（如果实现了的话）
    // this._lightningManager.sparkCGLightning(this._index);
    // 记录开始时间
    let lastTime = Date.now();
    
    /**
     * 动画更新函数（每帧执行）
     * 根据时间计算闪电强度，并更新到云层材质
     */
    const animationManager = this._lightningManager.app?.animationManager;
    if (!animationManager) {
      this._isEnabled = false;
      return;
    }

    const updateKey = `LightningFlash_${this._index}_${Date.now()}_${Math.floor(
      Math.random() * 1e6
    )}`;
    this._flashUpdateKey = updateKey;

    const f = () => {
      // 计算从开始到现在经过的时间（毫秒）
      let delta = Date.now() - lastTime;
      
      // 如果超过生命周期，清理并停止动画
      if (delta > LightningToCloud.lifeTime * 1e3) {
        this._lightningManager.updateCCLightningStrength(this._index, 0); // 强度设为0
        this._isEnabled = false; // 标记为未启用
        // 重置所有属性
        this.lightningCenterTimes = [];
        this.lightningStrength = 0;
        this.lightningPosition = zero;
        // 注销动画循环
        animationManager.unload(updateKey);
        return;
      }
      
      // 计算当前时间在生命周期中的位置（秒）
      let lifeTime = (delta / 1e3) % LightningToCloud.lifeTime,
        strength = 0; // 当前强度
      
      // 遍历所有闪光时间点，计算当前强度
      for (let i = 0; i < flashTime; i++) {
        let centerTime = this.lightningCenterTimes[i];
        
        // 检查当前时间是否在闪光窗口内（中心时间 ± 0.05秒）
        if (
          lifeTime >= centerTime - 0.5 * LightningToCloud.lightningTime &&
          lifeTime <= centerTime + 0.5 * LightningToCloud.lightningTime
        ) {
          // 使用抛物线函数计算强度
          // 公式：strength = 1 - 4 * (1/T)² * (t - t₀)²
          // 在中心时刻强度为1，在边界时刻强度为0，形成平滑的闪光效果
          strength =
            1 -
            4 *
              Math.pow(1 / LightningToCloud.lightningTime, 2) *
              Math.pow(lifeTime - centerTime, 2);
          
          // 乘以随机系数，使每次闪光亮度略有不同
          strength *= coefficients[i];
        }
      }
      
      // 更新闪电强度到云层材质
      this._lightningManager.updateCCLightningStrength(this._index, strength);
    };
    
    // 注册到场景的每帧更新循环
    animationManager.regist(updateKey, f);
  }
}

/**
 * 闪电管理器类
 * 统一管理场景中的所有闪电效果，包括云到云闪电(CC)和云到地闪电(CG)
 */
export default class LightningManager {
  // 同时存在的闪电最大数量
  static lightningCount = 5;
  
  /**
   * 构造函数
   * @param {Object} cloud - 云层对象，包含闪电数据数组
   * @param {Object} app - 应用实例，用于注册渲染循环
   */
  constructor(cloud, app) {
    this.isEnabled = true; // 是否启用闪电系统
    this.lightningFrequency = 1.0; // 闪电频率（0-1之间，值越大闪电越频繁）
    this._CClightnings = []; // 云到云闪电数组 (Cloud-to-Cloud)
    this._CGlightnings = []; // 云到地闪电数组 (Cloud-to-Ground)，暂未实现
    this.cloud = cloud; // 云层对象引用
    this.app = app; // 应用实例引用
    this.scene = app?.scene; // 缓存场景引用，供闪电实例使用
    
    // 创建指定数量的闪电实例
    for (let i = 0; i < LightningManager.lightningCount; i++) {
      this._CClightnings.push(new LightningToCloud(this, i));
      // 地面闪电暂未实现
      // this._CGlightnings.push(new LightningToMesh(this, i));
    }
    
    // 记录上次触发闪电的时间
    this._lastTriggerTime = Date.now();
    this._animationKey = `Lightning_Update_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;

    /**
     * 主更新循环
     * 每隔一段时间根据频率随机触发闪电
     */
    this._updateHandler = () => {
      if (!this.isEnabled) return;

      const now = Date.now();
      if (now - this._lastTriggerTime <= LightningToCloud.lifeTime * 1e3 + 1e3) return;
      this._lastTriggerTime = now;

      for (let i = 0; i < LightningManager.lightningCount; i++) {
        const frequency = Math.min(1, Math.max(0, this.lightningFrequency));
        if (Math.random() > 1 - 0.4 * frequency) {
          this._CClightnings[i].start();
        }
      }
    };

    this.app.animationManager.regist(this._animationKey, this._updateHandler);
  }
  /**
   * 更新云到云闪电的位置
   * @param {number} index - 闪电索引
   * @param {Vector3} position - 新的位置向量
   */
  updateCCLightningPosition(index, position) {
    // 将Vector3位置数据存储到云层的平铺数组中
    // 每个闪电占用3个连续位置 [x, y, z]
    this.cloud.lightningPositions[index * 3 + 0] = position.x;
    this.cloud.lightningPositions[index * 3 + 1] = position.y;
    this.cloud.lightningPositions[index * 3 + 2] = position.z;
  }
  
  /**
   * 更新云到云闪电的强度
   * @param {number} index - 闪电索引
   * @param {number} strength - 强度值（0-2.4之间）
   */
  updateCCLightningStrength(index, strength) {
    this.cloud.lightningStrengths[index] = strength;
  }
  
  /**
   * 更新云到云闪电的影响范围
   * @param {number} index - 闪电索引
   * @param {number} range - 影响范围半径
   */
  updateCCLightningRange(index, range) {
    this.cloud.lightningRanges[index] = range;
  }
  
  /**
   * 触发云到地闪电
   * @param {number} index - 闪电索引
   * @note 此功能暂未实现，调用会报错
   */
  sparkCGLightning(index) {
    // 注意：_CGlightnings数组为空，此方法暂不可用
    // this._CGlightnings[index].sparkedByCCLightning(this._CClightnings[index]);
  }
}
