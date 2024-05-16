import BaseProxy from '../BaseProxy';

export default class CubeHeatMapProxy extends BaseProxy {
  static type = 'CubeHeatMap';

  constructor(app, params) {
    super(app, params);
    this.isCubeHeatMap = true; // 标识
    this.isGraphElement = true;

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

  get heatMapInstance() {
    return this.node?.heatmapInstance;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this._path = value || [];
    this.node.path = value;
    if (this.cubeHeatMap) {
      this.node.setMapInstance();
      // this.position = this.node._position;
    }
  }

  get path() {
    return this._path;
  }

  /**
   * 设置/获取高度
   */
  set height(value) {
    this._height = value;
    this.node.height = value;
    if (this.cubeHeatMap) {
      this.cubeHeatMap.material.uniforms.maxValue.value = value;
      this.node.setMapInstance();
      // this.position = this.node._position;
    }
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
   * 设置/获取线框模式
   */
  set wireframe(value) {
    this._wireframe = value;
    if (this.cubeHeatMap) this.cubeHeatMap.material.wireframe = value;
  }

  get wireframe() {
    return this._wireframe;
  }

  /**
   * 设置/获取透明度
   */
  set opacity(value) {
    this._opacity = value;
    if (this.cubeHeatMap) this.cubeHeatMap.material.uniforms.opacity.value = value;
  }

  get opacity() {
    return this._opacity;
  }

  /**
   * 设置/获取最大透明度
   */
  set maxOpacity(value) {
    this._maxOpacity = value;
    if (this.heatMapInstance)
      this.heatMapInstance.configure({
        maxOpacity: value
      });
    if (this.cubeHeatMap) {
      this.cubeHeatMap.material.uniforms.maxOpacity.value = value;
      this.cubeHeatMap.material.uniforms.heightMap.value.needsUpdate = true;
    }
  }

  get maxOpacity() {
    return this._maxOpacity;
  }

  /**
   * 设置/获取模糊程度
   */
  set blur(value) {
    this._blur = value;
    if (this.heatMapInstance)
      this.heatMapInstance.configure({
        blur: value
      });
    if (this.cubeHeatMap) this.cubeHeatMap.material.uniforms.heightMap.value.needsUpdate = true;
  }

  get blur() {
    return this._blur;
  }

  /**
   * 设置/获取颜色类型
   */
  set colorType(value) {
    this._colorType = value;
    if (this.heatMapInstance)
      this.heatMapInstance.configure({
        gradient: this.node.getColorStep(value, this.colorStep)
      });
    if (this.cubeHeatMap) this.cubeHeatMap.material.uniforms.heightMap.value.needsUpdate = true;
  }

  get colorType() {
    return this._colorType;
  }

  /**
   * 设置/获取自定义颜色
   */
  set colorStep(value) {
    this._colorStep = value;
    if (this.heatMapInstance && this.colorType === 'custom') {
      this.heatMapInstance.configure({
        gradient: this.node.getColorStep(this.colorType, value)
      });
      if (this.cubeHeatMap) this.cubeHeatMap.material.uniforms.heightMap.value.needsUpdate = true;
    }
  }

  get colorStep() {
    return this._colorStep;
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
        const {
          height,
          path,
          density,
          precision,
          wireframe,
          colorType,
          colorStep,
          maxOpacity,
          blur,
          opacity
        } = data;
        this.path = path;

        this.height = height;
        this.density = density;
        this.precision = precision;
        this.node.setMapInstance(data, canvas);
        this.blur = blur;
        this.colorType = colorType;
        this.colorStep = colorStep;
        this.maxOpacity = maxOpacity;
        this.opacity = opacity;
        this.node.creatHeatMap(data, canvas);
        this.wireframe = wireframe;
        this.position = this.node._position;
      }
    }
  }
}
