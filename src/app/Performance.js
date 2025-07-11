// // 性能测试面板
// export default class Performance {
//   constructor(opts) {
//     this.renderer = opts.renderer;
//     let e = Date.now();
//     let t = e;
//     let i = 0;
//     let n = 0;
//     this.start = () => {
//       e = Date.now();
//     };
//     this.stop = () => {
//       i++;
//       const e = Date.now();
//       return e >= t + 1e3 && ((n = Math.round((1e3 * i) / (e - t))), (t = e), (i = 0)), e;
//     };
//     this.update = () => {
//       e = this.stop();
//     };
//     //  查看场景信息
//     this.getRendereInfo = () => {
//       const info = {
//         fps: n,
//         geometries: this.renderer.info.memory.geometries,
//         textures: this.renderer.info.memory.textures,
//         calls: this.renderer.info.render.calls,
//         faces:
//           Math.floor((this.renderer.info.render.triangles - 18) / 3) < 0
//             ? 0
//             : Math.floor((this.renderer.info.render.triangles - 18) / 3),
//         vertices:
//           this.renderer.info.render.triangles - 18 < 0
//             ? 0
//             : this.renderer.info.render.triangles - 18
//       };
//       console.log('场景信息', info);
//       this.renderer.info.reset();
//       return info;
//     };
//   }
// }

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
