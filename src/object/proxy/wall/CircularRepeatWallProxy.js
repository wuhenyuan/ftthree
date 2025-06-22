import WallProxy from '../WallProxy';

export default class CircularRepeatWallProxy extends WallProxy {
  static type = 'CircularRepeatWall';

  /**
   * @description 重复贴图围墙
   * @param {object} options - 参数
   * @param {string} options.name - 围墙名称
   * @param {string} options.color - 围墙颜色
   * @param {Array} options.path - 围墙路径
   * @param {string} options.map - 围墙贴图
   * @param {number} options.speed - 围墙速度
   * @param {number} options.height - 围墙高度
   * @param {number} options.alphaMap - 透明贴图
   * @param {number} options.direction - 围墙方向 0-向上 1-向左 2-向右 3-向下
   * @param {number} options.facePosition - 围墙顶面或者底面，或者无   top 1 bottom -1 none 0
   * @param {string} options.topMap - 围墙顶部或者顶面的颜色
   * @param {number} options.faceOpacity - 围墙顶面透明度
   * @param app
   * @param params
   * @param {number} options.repeat - 贴图重复次数
   */
  constructor(app, params) {
    super(app, params);
    this.isCircularRepeatWall = true; // 标识
    // radius center path 互相关联
    this._radius = 0;
    this._center = [0, 0, 0];
    this._path = [0, 0, 0, 1, 0, 0];
  }

  /**
   * @description 设置/获取方向
   * @param {any} value - 方向值
   */
  set direction(value) {
    this._direction = value;
    this.wall.material.uniforms.direction.value = value;
  }

  get direction() {
    return this._direction;
  }

  // set radius(val) {
  //   this._radius = val;
  //   this.path = this.calPath();
  // }

  // set position(val) {
  //   super.position = val;
  //   this.center = [...val];
  // }

  /**
   * @description 设置中心点坐标
   * @param {Array<number>} val - 中心点坐标 [x, y, z]
   */
  set center(val) {
    if (JSON.stringify(val) === JSON.stringify(this._center)) return;
    const dx = val[0] - this._center[0];
    const dy = val[1] - this._center[1];
    const dz = val[2] - this._center[2];
    this._center = [...val];
    const [a, b, c] = val;

    if (!this._path || !this._path.length) return;

    // 更新整个路径
    this._path[0] = a;
    this._path[1] = b;
    this._path[2] = c;
    this._path[3] += dx;
    this._path[4] += dy;
    this._path[5] += dz;
    this.updateWallPath();
  }

  get center() {
    return this._center;
  }

  /**
   * @description 获取半径
   * @returns {number}
   */
  get radius() {
    return this._radius;
  }

  /**
   * @description 设置半径
   * @param {number} val - 半径值
   */
  set radius(val) {
    if (val === this._radius) return;
    const oRadius = this._radius;
    this._radius = val;
    if (!this._center) return;
    const [cx, cy, cz] = this._center;
    const [, , , px, py, pz] = this.path;
    const pixel = val / oRadius;
    const npx = (px - cx) * pixel;
    const npy = (py - cy) * pixel;
    const npz = (pz - cz) * pixel;
    // 更新边缘点
    this._path[3] = npx;
    this._path[4] = npy;
    this._path[5] = npz;
    this.updateWallPath();
  }

  /**
   * @description 设置路径数组
   * @param {Array<number>} val - 路径数组，长度为3或6
   */
  set path(val) {
    if (!val) return;
    this._path = val;
    if (val.length === 0) this.node.path = [];
    if (val.length === 3) {
      this._center = [...val];
      this.node.path = [];
    }
    if (val.length === 6) {
      const [a, b, c, x, y, z] = val;
      this._center = [a, b, c];
      this._radius = Math.hypot(a - x, b - y, c - z);
      this.updateWallPath();
    }
  }

  get path() {
    return this._path;
  }

  /**
   * 更新墙体路径，重新计算并赋值给 node.path
   */
  updateWallPath() {
    const path = this.calPath();
    this._nodePath = path;
    this.node.path = path;
  }

  /**
   * 计算墙体圆形路径
   * @returns {number[]} 返回路径点数组，格式为 [x1, y1, z1, x2, y2, z2, ...]
   */
  calPath() {
    const path = [];
    // const radius = 10;
    const { _radius: radius } = this;
    if (radius === 0) return [];
    const numPoints = 32;
    const [cx, , cy] = this._center;

    for (let i = 0; i < numPoints; i++) {
      const angle = (i * Math.PI * 2) / numPoints; // 将圆周分成32等份
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle);
      //   points.push({ x, 0, y });
      path.push(x + cx, 0, y + cy);
    }

    // 闭环
    path.push(path[0], path[1], path[2]);
    console.log(path);
    return path;
  }

  /**
   * 创建墙体面片（贴面），用于显示墙面纹理或特效
   */
  createWallFace() {
    const { facePosition, faceOpacity, faceRepeat, callback, faceColor } = this;

    let path;
    if (this._nodePath) path = this._nodePath;
    else path = this.calPath();
    this.node.createFace({
      facePosition,
      color: faceColor,
      faceOpacity,
      faceMap: this.faceMapTexture,
      faceAlphaMap: this.faceAlphaMapTexture,
      repeat: faceRepeat,
      callback,
      position: this.position,
      scale: this.scale,
      path
    });
  }

  /**
   * 创建并初始化重复墙体，包含纹理映射和动态效果设置
   */
  createRepeatWall() {
    const {
      id,
      name,
      facePosition,
      color,
      direction,
      // faceOpacity,
      // faceRepeat,
      // callback,
      height,
      // path,
      // faceColor,
      speed,
      glow
    } = this.data;
    // const { position, scale } = this;
    this.height = height;
    // this.path = path;
    if (!this.node.path) {
      this.updateWallPath();
    }

    this.node.createWall({
      color,
      map: this.mapTexture,
      alphaMap: this.alphaMapTexture,
      direction
    });

    if (facePosition === 1 || facePosition === -1) this.createWallFace();

    if (this.wall) {
      this.speed = speed;
      this.glow = glow;
      this.direction = direction;
      // this.faceColor = data.faceColor;
      // this.faceOpacity = data.faceOpacity;
      // this.faceRepeat = data.faceRepeat;
      const image = new Image();
      image.src = this.map;
      image.onload = () => {
        this.wall.material.uniforms.repeatX.value =
          this.node.trailLength / ((this.height / image.height) * image.width);
      };
    }
    this.enter();
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    if (data.map && (data.map !== this.map || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await super.load(data.map, 'map');
        await super.load(data.alphaMap, 'alphaMap');
        await super.load(data.faceAlphaMap, 'faceAlphaMap');
        await super.load(data.faceMap, 'faceMap');
        if (node.isReady()) {
          this.data = data;

          this.radius = data.radius;
          this.center = [...data.center];
          super.deserialize(data);
          this.createRepeatWall();
        }
      }
    }
  }
}
