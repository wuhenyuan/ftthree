import {
  AdditiveBlending,
  CanvasTexture,
  ClampToEdgeWrapping,
  Color,
  DoubleSide,
  LinearFilter,
  LinearEncoding,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Vector2,
  Vector3
} from 'three';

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

    // 触发云到地闪电表现
    this._lightningManager.sparkCGLightning(this._index);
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
 * 云到地闪电（网格表现）
 *
 * 使用 Three.js 创建一个面片来模拟从云层照射到地面的闪电柱。
 * 负责纹理加载、Mesh 初始化、朝向相机以及闪烁动画的生命周期管理。
 */
class LightningToMesh {
  static TEXTURE_WIDTH = 256;
  static TEXTURE_HEIGHT = 1024;
  static GENERATION = 3; // 闪电纹理生成代数
  static MAX_SEGMENT_OFFSET = 180; // 最大偏移量
  static LIGHTNING_WIDTH = 10; // 闪电宽度
  static MIN_WIDTH = 220; // 最小宽度
  static WIDTH_MULTIPLIER = 0.045; // 宽度倍数
  static FLASH_LIFETIME = 0.3; // 闪烁生命周期（秒）
  static PEAK_DURATION = 0.1; // 峰值持续时间（秒）
  static MAX_SEGMENTS = 2048; // 生成的最大段数，用于限制性能
  static PEAK_COLOR = { r: 2.8, g: 2.85, b: 3.0 }; // 峰值颜色
  static TAIL_COLOR = { r: 1.2, g: 1.25, b: 1.35 }; // 尾色
  static PEAK_EMISSIVE_STRENGTH = 100; // 峰值发光强度
  static TAIL_EMISSIVE_STRENGTH = 1; // 尾色发光强度
  static BLUR_RADIUS = 12; // 模糊半径：用于边缘柔化效果（像素）
  static BLUR_ALPHA = 0.45; // 模糊透明度：控制边缘羽化的不透明度

  constructor(lightningManager, index) {
    /** 引用主闪电管理器，便于读取场景、动画管理器等公共资源 */
    this._lightningManager = lightningManager;
    /**当前闪电实例在管理器数组中的编号 */
    this._index = index;
    /** 用于展示闪电的平面网格 */
    this._mesh = null;
    /**  闪电贴图缓存，避免重复加载 */
    this._texture = null;
    /** 保存在 animationManager 中注册的朝向更新回调 key */
    this._animationKey = null;
    /** 画布 */
    this._canvas = null;
    /**画布上下文 */
    this._context = null;
  }

  async _createTexture() {
    if (this._texture) return this._texture;

    const canvas = document.createElement('canvas');
    canvas.width = LightningToMesh.TEXTURE_WIDTH;
    canvas.height = LightningToMesh.TEXTURE_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) return null;

    this._canvas = canvas;
    this._context = context;

    const texture = new CanvasTexture(canvas);
    texture.encoding = LinearEncoding;
    texture.generateMipmaps = false;
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.wrapS = ClampToEdgeWrapping;
    texture.wrapT = ClampToEdgeWrapping;
    texture.needsUpdate = true;

    this._texture = texture;
    this._updateLightningTexture();
    return texture;
  }

  async _initMesh() {
    const { scene, app } = this._lightningManager;
    if (!scene || this._mesh) return this._mesh;
    const texture = await this._createTexture();
    if (!texture) return null;

    // 使用单位长宽的平面，后续根据云层高度动态缩放
    const geometry = new PlaneGeometry(1, 2);
    const material = new MeshStandardMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      toneMapped: false,
      metalness: 0,
      roughness: 1,
      emissive: new Color(1, 1, 1),
      emissiveIntensity: LightningToMesh.TAIL_EMISSIVE_STRENGTH
    });

    // 初始完全透明，等待闪电真正点亮时再渐显
    material.opacity = 0;
    material.alphaTest = 0.02;
    material.color.setRGB(
      LightningToMesh.TAIL_COLOR.r,
      LightningToMesh.TAIL_COLOR.g,
      LightningToMesh.TAIL_COLOR.b
    );

    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.renderOrder = 9999;

    scene.add(mesh);
    this._mesh = mesh;
    this._animationKey = `LightningMesh_${this._index}_${Date.now()}_${Math.floor(
      Math.random() * 1e6
    )}`;

    // 始终面向当前相机，实现 billboard 效果
    app.animationManager?.regist(this._animationKey, () => {
      if (!this._mesh) return;
      const camera = app?.activeCamera ?? app?.camera;
      if (!camera) return;
      this._mesh.lookAt(camera.position);
    });

    return mesh;
  }

  _cleanupAnimation() {
    if (!this._animationKey) return;
    this._lightningManager.app?.animationManager?.unload(this._animationKey);
    this._animationKey = null;
  }

  _cleanup() {
    this._cleanupAnimation();
    if (this._mesh) {
      this._mesh.parent?.remove(this._mesh);
      this._mesh.geometry?.dispose?.();
      this._mesh.material?.dispose?.();
      this._mesh = null;
    }
    if (this._texture) {
      this._texture.dispose?.();
      this._texture = null;
    }
    this._canvas = null;
    this._context = null;
  }

  async sparkedByCCLightning(lightning) {
    const { scene, app, cloud } = this._lightningManager;
    if (!scene || !app || !app.animationManager) return;

    const mesh = (await this._initMesh()) ?? this._mesh;
    if (!mesh || !lightning) return;

    this._updateLightningTexture();

    const flashes = lightning.lightningCenterTimes?.length ?? 0;
    if (flashes < 2) return;

    // 随机挑选一次闪光作为网格点亮的起始时间
    const flashIndex = Math.floor(Math.random() * (flashes - 1));
    const sparkTime = lightning.lightningCenterTimes[flashIndex];

    // 通过云层最低高度来估算闪电长度：横向铺开，纵向拉长
    const lightningHeight = Math.max(
      lightning.lightningPosition.y,
      cloud?.lowestCloudAltitude ?? 1500
    );
    const halfHeight = lightningHeight / 2;
    const width = Math.max(
      LightningToMesh.MIN_WIDTH,
      (cloud?.lightningRanges?.[this._index] ?? LightningToCloud.lightningRange) *
        LightningToMesh.WIDTH_MULTIPLIER
    );

    mesh.scale.set(width * 1.05, halfHeight * 1.2, 1.05);
    mesh.position.set(lightning.lightningPosition.x, halfHeight, lightning.lightningPosition.z);

    const material = mesh.material;
    const startTime = Date.now();
    // 随机决定是否闪烁中途中断，模拟真实闪电忽明忽暗的特性
    const flickerHide = Math.random() > 0.2;

    // 从 SkyManager 读取动态配置的参数（如果存在），否则使用静态默认值
    const skyManager = scene?._skyManager;
    const maxLife = skyManager?._lightningFlashLifetime ?? LightningToMesh.FLASH_LIFETIME;
    const peakDuration = skyManager?._lightningPeakDuration ?? LightningToMesh.PEAK_DURATION;

    const animationKey = `LightningMeshFlash_${this._index}_${Date.now()}_${Math.floor(
      Math.random() * 1e6
    )}`;

    const applyColor = factor => {
      const peak = LightningToMesh.PEAK_COLOR;
      const tail = LightningToMesh.TAIL_COLOR;
      material.color.setRGB(
        peak.r + (tail.r - peak.r) * factor,
        peak.g + (tail.g - peak.g) * factor,
        peak.b + (tail.b - peak.b) * factor
      );
      material.emissiveIntensity =
        LightningToMesh.PEAK_EMISSIVE_STRENGTH +
        (LightningToMesh.TAIL_EMISSIVE_STRENGTH - LightningToMesh.PEAK_EMISSIVE_STRENGTH) * factor;
    };

    const hideLightning = () => {
      mesh.visible = false;
      material.opacity = 0;
      applyColor(1);
    };

    const update = () => {
      const deltaMs = Date.now() - startTime;
      const elapsed = deltaMs / 1000;
      const timeSinceSpark = elapsed - sparkTime;

      if (timeSinceSpark >= maxLife) {
        // 生命周期结束，关闭可见性并移除动画
        hideLightning();
        app.animationManager.unload(animationKey);
        return;
      }

      if (timeSinceSpark < 0) {
        hideLightning();
        return;
      }

      mesh.visible = true;

      if (timeSinceSpark <= peakDuration) {
        material.opacity = 1;
        applyColor(0);
      } else if (flickerHide && timeSinceSpark > peakDuration * 1.8) {
        hideLightning();
      } else {
        const decayDuration = Math.max(maxLife - peakDuration, maxLife * 0.15);
        const fade = 1 - (timeSinceSpark - peakDuration) / decayDuration;
        const clamped = Math.min(Math.max(1 - fade, 0), 1);
        applyColor(clamped);
        material.opacity = Math.max(fade * 0.4, 0);
      }
    };

    app.animationManager.regist(animationKey, update);
  }

  /**
   * 更新闪电纹理
   * 每次闪电触发时都会重新生成随机的闪电形状，实现"每次闪电都不同"的效果
   * @param {boolean} mainBranchOnly - 是否只绘制主干（无分支），默认 false
   * @param {Array<LightningSegment>} presetSegments - 预设的线段数组（可选，用于复用）
   * @returns {Array<LightningSegment>} 生成的线段数组
   */
  _updateLightningTexture(mainBranchOnly = false, presetSegments) {
    if (!this._canvas || !this._context || !this._texture) return [];

    const ctx = this._context;
    const { width, height } = this._canvas;

    // 生成新的随机闪电线段，或使用预设线段
    const segments = presetSegments ?? this._generateLightningSegments(mainBranchOnly);

    // 清空画布，准备绘制新的闪电
    ctx.clearRect(0, 0, width, height);

    // 创建垂直渐变作为基础填充色（用于 fillRect 绘制）
    // 这个渐变从顶部到底部创建透明边缘，避免矩形背景
    const gradient = ctx.createLinearGradient(width / 2, 0, width / 2, height);
    gradient.addColorStop(0, 'rgba(255,255,255,0.05)'); // 顶部：几乎透明
    gradient.addColorStop(0.08, 'rgba(220,235,255,0.85)'); // 顶部边缘：淡蓝白色
    gradient.addColorStop(0.5, 'rgba(255,255,255,1.0)'); // 中心：纯白，最亮
    gradient.addColorStop(1, 'rgba(220,235,255,0.05)'); // 底部：几乎透明
    ctx.fillStyle = gradient;
    ctx.globalCompositeOperation = 'source-over'; // 正常叠加模式

    // 遍历所有线段并绘制
    segments.forEach(segment => {
      // 根据线段类型设置不同的透明度：主干更明显，分支更淡
      ctx.globalAlpha = segment.isMainBranch ? 0.85 : 0.3;
      this._drawSegment(segment);
    });

    // 标记纹理需要更新到 GPU
    this._texture.needsUpdate = true;
    return segments;
  }

  /**
   * 生成闪电线段（分形算法）
   * 使用递归细分算法生成具有自然随机性的闪电路径
   * 基于中点位移法（Midpoint Displacement）生成主干和分支
   * @param {boolean} mainBranchOnly - 是否只生成主干（无侧分支）
   * @returns {Array<LightningSegment>} 闪电线段数组
   */
  _generateLightningSegments(mainBranchOnly) {
    const width = LightningToMesh.TEXTURE_WIDTH;
    const height = LightningToMesh.TEXTURE_HEIGHT;

    // 定义闪电的起点和终点（画布中心上下位置）
    const start = new Vector2(width / 2, height * 0.1); // 顶部 10% 位置
    const end = new Vector2(width / 2, height * 0.9); // 底部 90% 位置

    // 初始化：从一条完整的垂直线段开始
    let segments = [new LightningSegment(start, end, true)];
    let offset = LightningToMesh.MAX_SEGMENT_OFFSET; // 初始偏移量

    // 迭代细分：每次迭代将每个线段分裂为两段，并随机偏移中点
    for (let generation = 0; generation < LightningToMesh.GENERATION; generation++) {
      if (segments.length >= LightningToMesh.MAX_SEGMENTS) break; // 防止段数过多
      const nextSegments = [];

      for (const segment of segments) {
        if (nextSegments.length >= LightningToMesh.MAX_SEGMENTS) break;

        // 计算随机偏移量（在垂直于线段方向上随机偏移）
        const offsetAmount = (Math.random() - 0.5) * 2 * offset; // [-offset, +offset]
        const offsetVec = segment.perpendicularDirection.clone().multiplyScalar(offsetAmount);

        // 计算中点并应用偏移
        const midPoint = segment.centerPoint.clone().add(offsetVec);

        // 将原线段分裂为两段
        const left = new LightningSegment(
          segment.startPoint.clone(),
          midPoint.clone(),
          segment.isMainBranch
        );
        const right = new LightningSegment(
          midPoint.clone(),
          segment.endPoint.clone(),
          segment.isMainBranch
        );
        nextSegments.push(left, right);

        if (nextSegments.length >= LightningToMesh.MAX_SEGMENTS) break;

        // 生成侧分支（如果启用）
        if (!mainBranchOnly) {
          // 计算当前中点在整条闪电中的进度（0=顶部，1=底部）
          const progress = (midPoint.y - start.y) / Math.max(end.y - start.y, 1e-3);

          // 分支长度随进度递减：顶部分支长，底部分支短
          // 公式：0.7 * (3 - 2.5 * progress)
          // 当 progress=0（顶部）时，branchScale ≈ 2.1
          // 当 progress=1（底部）时，branchScale ≈ 0.35
          const branchScale = 0.7 * (3 - 2.5 * progress);

          // 分支方向：从线段起点指向中点的方向
          const branchDirection = midPoint.clone().sub(segment.startPoint);

          // 计算分支终点
          const branchEnd = midPoint.clone().add(branchDirection.multiplyScalar(branchScale));

          if (nextSegments.length < LightningToMesh.MAX_SEGMENTS) {
            // 创建侧分支线段（标记为非主干）
            nextSegments.push(new LightningSegment(midPoint.clone(), branchEnd, false));
          }
        }
      }

      // 更新线段数组，并限制数量
      segments = nextSegments.slice(0, LightningToMesh.MAX_SEGMENTS);

      // 每次迭代，偏移量减半（逐渐细化细节）
      offset /= 2;
    }

    return segments.slice(0, LightningToMesh.MAX_SEGMENTS);
  }

  /**
   * 绘制单个闪电段
   * 使用 Canvas 2D API 绘制带有发光效果和圆角的闪电线段，消除锯齿感
   * @param {LightningSegment} segment - 闪电段对象，包含起点、终点、方向等信息
   */
  _drawSegment(segment) {
    if (!this._context) return;
    const ctx = this._context;

    // 1. 计算线段旋转角度
    // 由于线段方向是向量，需要转换为角度并调整坐标系（Canvas Y轴向下）
    // Math.atan2 返回的是从 X 轴正方向到向量的角度，减去 PI/2 使其垂直向下为 0 度
    const angle = Math.atan2(segment.direction.y, segment.direction.x) - Math.PI / 2;

    // 2. 保存当前 Canvas 状态（变换矩阵、样式等）
    ctx.save();

    // 3. 将坐标原点移动到线段起点，并旋转画布以对齐线段方向
    // 这样后续绘制可以简单地从 (0,0) 画到 (0, length)
    ctx.translate(segment.startPoint.x, segment.startPoint.y);
    ctx.rotate(angle);

    // 4. 设置线条端点和连接处样式为圆角
    // 'round' 可以消除尖锐的边角，让闪电看起来更平滑
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 5. 根据是否为主干分支计算线宽
    // 主干（isMainBranch=true）使用完整宽度，支干使用 70% 宽度
    const lineWidth = LightningToMesh.LIGHTNING_WIDTH * (segment.isMainBranch ? 1 : 0.7);

    // 6. 创建从起点到终点的线性渐变，模拟闪电的亮度衰减
    // 渐变方向：从 (0,0) 起点到 (0, segment.length) 终点
    const gradient = ctx.createLinearGradient(0, 0, 0, segment.length);
    gradient.addColorStop(0, 'rgba(255,255,255,0.95)'); // 起点：接近纯白，高亮度
    gradient.addColorStop(1, 'rgba(220,235,255,0.15)'); // 终点：淡蓝色，低亮度

    // 7. 应用渐变作为描边样式
    ctx.strokeStyle = gradient;
    ctx.lineWidth = lineWidth;

    // 8. 设置阴影/发光效果，模拟闪电的辉光
    // 主干使用更强的模糊（6px），支干使用较弱的模糊（3px）
    const blur = segment.isMainBranch ? 6 : 3;
    ctx.shadowBlur = blur; // 模糊半径
    ctx.shadowColor = 'rgba(255,255,255,0.6)'; // 白色半透明阴影，营造发光感

    // 9. 绘制直线路径
    ctx.beginPath();
    ctx.moveTo(0, 0); // 从原点开始（已经通过 translate 移到了 segment.startPoint）
    ctx.lineTo(0, segment.length + 1); // 向下画到终点（+1 确保完全覆盖）

    // 10. 执行描边操作，应用所有设置的样式（渐变、线宽、圆角、阴影）
    ctx.stroke();

    // 11. 清除阴影设置，避免影响后续绘制
    ctx.shadowBlur = 0;

    // 12. 恢复 Canvas 状态（变换和样式）到绘制前
    ctx.restore();
  }
}

/**
 * 闪电线段类
 * 表示闪电的一个小段，包含位置、方向、长度等几何信息
 * 用于闪电分形生成和绘制
 */
class LightningSegment {
  /**
   * @param {Vector2} startPoint - 线段起点（2D坐标）
   * @param {Vector2} endPoint - 线段终点（2D坐标）
   * @param {boolean} isMainBranch - 是否为主干（true=主干，false=侧分支）
   */
  constructor(startPoint, endPoint, isMainBranch) {
    this.startPoint = startPoint; // 线段起点
    this.endPoint = endPoint; // 线段终点
    this.isMainBranch = isMainBranch; // 是否为主干

    // 计算方向向量（从起点到终点）
    this.direction = endPoint.clone().sub(startPoint);

    // 计算线段长度
    this.length = this.direction.length();

    // 处理零长度线段（防止除零错误）
    if (this.length === 0) {
      this.direction.set(0, 1); // 默认向下方向
      this.length = 0;
    } else {
      // 归一化方向向量（长度变为 1）
      this.direction.divideScalar(this.length);
    }

    // 计算垂直于线段的方向向量（用于中点偏移）
    // 2D向量垂直方向：(x, y) -> (-y, x)
    this.perpendicularDirection = new Vector2(-this.direction.y, this.direction.x);

    // 计算线段中点
    this.centerPoint = startPoint.clone().add(endPoint).multiplyScalar(0.5);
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
    this.enableGroundLightning = true; // 是否启用云到地闪电（闪电条显示）
    this._CClightnings = []; // 云到云闪电数组 (Cloud-to-Cloud)
    this._CGlightnings = []; // 云到地闪电数组 (Cloud-to-Ground)
    this.cloud = cloud; // 云层对象引用
    this.app = app; // 应用实例引用
    this.scene = app?.scene; // 缓存场景引用，供闪电实例使用

    // 创建指定数量的闪电实例
    for (let i = 0; i < LightningManager.lightningCount; i++) {
      this._CClightnings.push(new LightningToCloud(this, i));
      // 地面闪电暂未实现
      this._CGlightnings.push(new LightningToMesh(this, i));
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
   * 根据 enableGroundLightning 配置决定是否显示闪电条
   */
  sparkCGLightning(index) {
    // 检查是否启用地面闪电显示
    if (!this.enableGroundLightning) return;

    // 触发云到地闪电表现（闪电条）
    this._CGlightnings[index].sparkedByCCLightning(this._CClightnings[index]);
  }
}
