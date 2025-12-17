
// 性能测试面板
export default class Performance {
  constructor(opts) {
    this.renderer = opts.renderer;
    this.scene = null; // 需要在 App 中设置

    // FPS 相关 - 使用 performance.now() 更精确
    let prevTime = performance.now();
    let frames = 0;
    let fps = 0;

    // 场景统计（只在场景变化时更新）
    this._sceneStats = {
      objects: 0,
      vertices: 0,
      triangles: 0
    };
    this._sceneStatsDirty = true; // 标记是否需要重新统计

    this.start = () => {
      prevTime = performance.now();
      frames = 0;
    };

    // 每帧调用，累计帧数并计算 FPS
    this.update = () => {
      frames++;
      const now = performance.now();
      // 每秒更新一次 FPS
      if (now >= prevTime + 1000) {
        fps = Math.round((frames * 1000) / (now - prevTime));
        prevTime = now;
        frames = 0;
      }
    };

    // 获取当前 FPS 值
    this.getFps = () => fps;

    // 初始值（主渲染前记录）
    this._startRenderStats = {
      calls: 0
    };

    // 记录主渲染前的状态
    this.beginStatsCapture = () => {
      this._startRenderStats.calls = this.renderer.info.render.calls;
    };

    /**
     * 标记场景统计需要更新
     * 在添加/删除物体、几何体变化时调用
     */
    this.markSceneStatsDirty = () => {
      this._sceneStatsDirty = true;
    };

    /**
     * 更新场景统计（遍历场景计算真实顶点和三角面数）
     * 只在 dirty 时才重新计算
     */
    this.updateSceneStats = () => {
      if (!this._sceneStatsDirty || !this.scene) return;

      this._sceneStats.objects = 0;
      this._sceneStats.vertices = 0;
      this._sceneStats.triangles = 0;

      this.scene.traverseVisible(object => {
        this._sceneStats.objects++;

        if (object.isMesh || object.isPoints || object.isLine) {
          const geometry = object.geometry;
          if (geometry && geometry.attributes && geometry.attributes.position) {
            this._sceneStats.vertices += geometry.attributes.position.count;

            if (object.isMesh) {
              if (geometry.index !== null) {
                this._sceneStats.triangles += geometry.index.count / 3;
              } else {
                this._sceneStats.triangles += geometry.attributes.position.count / 3;
              }
            }
          }
        }
      });

      this._sceneStatsDirty = false;
    };

    // 获取渲染信息
    this.getRendereInfo = () => {
      const deltaCalls = this.renderer.info.render.calls - this._startRenderStats.calls;

      // 如果需要，更新场景统计
      this.updateSceneStats();

      const faces = Math.floor(this._sceneStats.triangles);

      const info = {
        fps: fps,
        geometries: this.renderer.info.memory.geometries,
        textures: this.renderer.info.memory.textures,
        calls: Math.max(0, deltaCalls),
        objects: this._sceneStats.objects,
        vertices: this._sceneStats.vertices,
        triangles: faces,
        faces
      };

      return info;
    };
  }
}
