// 性能测试面板
export default class Performance {
  constructor(opts) {
    this.renderer = opts.renderer;

    // FPS 相关
    let e = Date.now();
    let t = e;
    let i = 0;
    let n = 0;

    this.start = () => {
      e = Date.now();
    };

    this.stop = () => {
      i++;
      const now = Date.now();
      if (now >= t + 1000) {
        n = Math.round((1000 * i) / (now - t));
        t = now;
        i = 0;
      }
      return now;
    };

    this.update = () => {
      e = this.stop();
    };

    // 初始值（主渲染前记录）
    this._startRenderStats = {
      calls: 0,
      triangles: 0
    };

    // 记录主渲染前的状态
    this.beginStatsCapture = () => {
      this._startRenderStats.calls = this.renderer.info.render.calls;
      this._startRenderStats.triangles = this.renderer.info.render.triangles;
    };

    // 获取主渲染后的增量信息
    this.getRendereInfo = () => {
      const deltaCalls = this.renderer.info.render.calls - this._startRenderStats.calls;
      const deltaTriangles = this.renderer.info.render.triangles - this._startRenderStats.triangles;

      const faces = Math.max(0, deltaTriangles);
      const vertices = faces * 3;

      const info = {
        fps: n,
        geometries: this.renderer.info.memory.geometries,
        textures: this.renderer.info.memory.textures,
        calls: Math.max(0, deltaCalls),
        faces,
        vertices
      };

      // console.log('场景信息（主渲染）', info);
      return info;
    };
  }
}
