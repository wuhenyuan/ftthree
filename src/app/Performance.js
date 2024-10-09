// 性能测试面板
export default class Performance {
  constructor(opts) {
    this.renderer = opts.renderer;
    let e = Date.now();
    let t = e;
    let i = 0;
    let n = 0;
    this.start = () => {
      e = Date.now();
    };
    this.stop = () => {
      i++;
      const e = Date.now();
      return e >= t + 1e3 && ((n = Math.round((1e3 * i) / (e - t))), (t = e), (i = 0)), e;
    };
    this.update = () => {
      e = this.stop();
    };
    //  查看场景信息
    this.getRendereInfo = () => {
      const info = {
        fps: n,
        geometries: this.renderer.info.memory.geometries,
        textures: this.renderer.info.memory.textures,
        calls: this.renderer.info.render.calls,
        faces:
          Math.floor((this.renderer.info.render.triangles - 18) / 3) < 0
            ? 0
            : Math.floor((this.renderer.info.render.triangles - 18) / 3),
        vertices:
          this.renderer.info.render.triangles - 18 < 0
            ? 0
            : this.renderer.info.render.triangles - 18
      };
      // console.log('场景信息', info);
      this.renderer.info.reset();
      return info;
    };
  }
}
