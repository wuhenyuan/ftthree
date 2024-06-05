import WallProxy from '../WallProxy';

export default class RepeatWallProxy extends WallProxy {
  static type = 'RepeatWall';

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
    this.isRepeatWall = true; // 标识
  }

  /**
   * 设置/获取方向
   */
  set direction(value) {
    this._direction = value;
    this.wall.material.uniforms.direction.value = value;
  }

  get direction() {
    return this._direction;
  }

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
      path,
      // faceColor,
      speed,
      glow
    } = this.data;
    // const { position, scale } = this;
    this.height = height;
    this.path = path;

    this.node.createWall({
      color,
      map: this.mapTexture,
      alphaMap: this.alphaMapTexture,
      direction
    });

    if (facePosition === 1 || facePosition === -1) this.createWallFace();

    // if (facePosition === 1 || facePosition === -1) {
    //   this.node.createFace({
    //     facePosition,
    //     color: faceColor,
    //     faceOpacity,
    //     faceMap: this.faceMapTexture,
    //     faceAlphaMap: this.faceAlphaMapTexture,
    //     repeat: faceRepeat,
    //     callback,
    //     position,
    //     scale,
    //     path
    //   });
    // }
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
          super.deserialize(data);
          this.createRepeatWall();
        }
      }
    }
  }
}
