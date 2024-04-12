import BaseProxy from '../BaseProxy';

export default class CubeHeatMapProxy extends BaseProxy {
  static type = 'CubeHeatMap';

  constructor(app, params) {
    super(app, params);
    this.isCubeHeatMapProxy = true; // 标识
    this.dataMin = null;
    this.dataMax = null;
    this.points = null;

    this.canvasSize = 400;

    this._size = null;
    this._blur = null;
    this._density = null;
    this._opacity = null;
    this._precision = null;
    this._height = null;
    this._colorType = null;
    this._wireframe = null;
    this._colorStep = null;
    this._tempSize = null;
    this._path = [
      // 经度 维度 权重比 半径
    ];
  }

  get cubeHeatMap() {
    return this.node?.cubeHeatMap;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this._path = value || [];
    this.node.getPoints(value);
  }

  get path() {
    return this._path;
  }

  /**
   * 设置/获取高度
   */
  set height(value) {
    this._height = value;
    this.node.getSize(value);
  }

  get height() {
    return this._height;
  }

  /**
   * 设置/获取精度
   */
  set precision(value) {
    this._precision = value;
    if (this.cubeHeatMap) this.node.updateGeometry(Math.floor(this.density * Math.max(value, 0.1)));
  }

  get precision() {
    return this._precision;
  }

  /**
   * 设置/获取密度
   */
  set density(value) {
    this._density = value;
    if (this.cubeHeatMap)
      this.node.updateGeometry(Math.floor(value * Math.max(this.precision, 0.1)));
  }

  get density() {
    return this._density;
  }

  initCubeHeatMap() {}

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
    const node = this.objects.createNode(data.type);
    this.node = node;
    if (node) {
      if (node.isReady()) {
        super.deserialize(data);
        const canvas = document.createElement('canvas');
        const app = document.querySelector(`body`);
        app.appendChild(canvas);

        canvas.width = this.canvasSize;
        canvas.height = this.canvasSize;
        const { height, path, density } = data;
        this.path = path;

        this.height = height;
        this.density = density;
        this.node.creatHeatMap(data, canvas);
      }
    }
  }
}
