import BaseProxy from '../BaseProxy';

export default class BasicHeatMapProxy extends BaseProxy {
  static type = 'BasicHeatMap';

  constructor(app, params) {
    super(app, params);
    this.isBasicHeatMap = true; // 标识
    this.isGraphElement = true;
    this._dimension = '2d';
    this._height = 1;
    this._size = null;
    this._tempSize = null;
    this._path = [];
    this._density = 1500;
    this._valueMax = 100;
    this._valueMin = 10;
    this._colorMax = '#FF6000';
    this._colorMin = '#009acf';
    this._alpha = 1;
  }

  get basicHeatMap() {
    return this.node?.basicHeatMap;
  }

  set points(data) {
    this.node.points = data;
    if (this.node.heatmapInstance) {
      this.node.updateHeatMap();
    }
  }

  get points() {
    return this.node.points;
  }

  /**
   * 设置/获取速度
   */
  set dimension(value) {
    if (!value && value === this._dimension) return;
    this._dimension = value;
    if (this.basicHeatMap) {
      this.node.remove(this.basicHeatMap);
      document.body.removeChild(this.heatmapCanvans);
      this.initBasicHeatMap(true);
    }
  }

  get dimension() {
    return this._dimension;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this._path = value || [];
    if (this.points.length === 0 && value.length > 3) this.initBasicHeatMap();
    if (this.basicHeatMap) this.updateSize();
  }

  get path() {
    return this._path;
  }

  /**
   * 设置/获取高度
   */
  set height(value) {
    if (value === this._height) return;
    this._height = value || 0;
    if (this.dimension === '3d' && this.basicHeatMap)
      this.basicHeatMap.material.uniforms.heightRatio.value = value;
  }

  get height() {
    return this._height;
  }

  /**
   * 设置/获取密度
   */
  set density(value) {
    this._density = value;
    if (this.path.length > 3) this.getPoints();
  }

  get density() {
    return this._density;
  }

  set alpha(value) {
    this._alpha = value;
  }

  get alpha() {
    return this._alpha;
  }

  set valueMax(value) {
    this._valueMax = value;
  }

  get valueMax() {
    return this._valueMax;
  }

  set valueMin(value) {
    this._valueMin = value;
  }

  get valueMin() {
    return this._valueMin;
  }

  set colorMax(value) {
    this._colorMax = value;
  }

  get colorMax() {
    return this._colorMax;
  }

  set colorMin(value) {
    this._colorMin = value;
  }

  get colorMin() {
    return this._colorMin;
  }

  updateSize() {
    if (this.path.length > 0) {
      this._tempSize = this.node.getSize(this.path);
    } else {
      this._tempSize = this.node.getPointsSize(this.points);
    }
    this.basicHeatMap.scale.x = this._tempSize.x / this._size.x;
    this.basicHeatMap.scale.y = this._tempSize.z / this._size.z;
    this.basicHeatMap.updateMatrixWorld(true);
  }

  getPoints() {
    this._tempSize = this.node.getSize(this.path);
    this._size = this._tempSize.clone();
    const points = [];
    for (let i = 0; i < this.density; i += 1) {
      points.push({
        coordinates: [Math.random() * this._tempSize.x, Math.random() * this._tempSize.z],
        properties: {
          value: Math.random() * 60
        }
      });
    }
    this.points = points;
  }

  updateHeatMap({ valueMax, valueMin, colorMax, colorMin, radius, blur, points }) {
    const params = {
      valueMax: valueMax ?? this.valueMax,
      valueMin: valueMin ?? this.valueMin,
      colorMax: colorMax ?? this.colorMax,
      colorMin: colorMin ?? this.colorMin,
      radius: radius ?? this.radius,
      blur: blur ?? this.blur,
      points: points ?? this.points
    };

    this.node.updateHeatMap(params);
  }

  initBasicHeatMap(isUpdate = false) {
    const canvasWidth = this.app.size[0];
    const canvasHeight = this.app.size[1];
    const heatmapCanvans = document.createElement('div');
    heatmapCanvans.style.width = `${canvasWidth}px`;
    heatmapCanvans.style.height = `${canvasHeight}px`;
    heatmapCanvans.style.display = 'none';
    heatmapCanvans.style.position = 'absolute';
    heatmapCanvans.style.top = '0';
    heatmapCanvans.style.left = '0';
    const app = document.querySelector(`body`);
    app.appendChild(heatmapCanvans);

    this.heatmapCanvans = heatmapCanvans;

    if (!this.points.length) {
      this.getPoints();

      if (!isUpdate) {
        const points = [];

        // 求最大最小经纬度
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        let max = 0;

        this.points.forEach(pos => {
          const lon = pos.coordinates[0];
          const lat = pos.coordinates[1];
          const { value } = pos.properties;
          minX = Math.min(minX, lon);
          minY = Math.min(minY, lat);
          maxX = Math.max(maxX, lon);
          maxY = Math.max(maxY, lat);
          max = Math.max(max, value);
        });

        // 计算 width ,heigh
        const boundaryWidth = Math.floor(Math.abs(maxX - minX));
        const boundaryHeight = Math.floor(Math.abs(maxY - minY));

        this.points.forEach(pos => {
          const lon = pos.coordinates[0];
          const lat = pos.coordinates[1];
          const { value } = pos.properties;

          const point = {
            x: (Math.floor(lon - minX) / boundaryWidth) * canvasWidth,
            y: ((boundaryHeight - Math.floor(lat - minY)) / boundaryHeight) * canvasHeight,
            value
          };
          points.push(point);
        });

        this.heatMapInfo = {
          points,
          boundaryWidth,
          boundaryHeight,
          max
        };
      }
    } else {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let max = -Infinity;

      this.points.forEach(({ x, y, value }) => {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
        max = Math.max(max, value);
      });

      const boundaryWidth = maxX - minX;
      const boundaryHeight = maxY - minY;

      this.heatMapInfo = {
        points: this.points,
        boundaryHeight,
        boundaryWidth,
        max
      };
    }

    this.node.createHeatMap({
      points: this.heatMapInfo.points,
      heatmapCanvans,
      boundaryWidth: this.heatMapInfo.boundaryWidth,
      boundaryHeight: this.heatMapInfo.boundaryHeight,
      max: null,
      heatmapOption: this.heatmapOption,
      height: this.height,
      dimension: this.dimension,
      valueMax: this.valueMax,
      valueMin: this.valueMin,
      colorMax: this.colorMax,
      colorMin: this.colorMin
    });
    // this.basicHeatMap.rotateX(Math.PI / 2);
    this.basicHeatMap.rotateX(-Math.PI / 2);
    this.basicHeatMap.position.y = 0.1;

    this.basicHeatMap.renderOrder = 1;

    // 同步点集尺寸，方便后续修改mesh尺寸
    this.basicHeatMap.geometry.computeBoundingBox();
    this._tempSize = this.node.getPointsSize(this.points);
    // this._size = this._tempSize;
    this._size = this._tempSize.clone();
    // this.basicHeatMap.geometry.boundingBox.getSize(this._tempSize);
    // this.basicHeatMap.geometry.scale(
    //   this._size.x / this._tempSize.x,
    //   this._size.z / this._tempSize.y,
    //   this._tempSize.z
    // );
    if (isUpdate) this.updateSize();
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
    const node = this.objects.createNode(data.type);
    this.node = node;
    this.data = data;
    if (node) {
      if (node.isReady()) {
        super.deserialize(data);
        const {
          alpha,
          valueMax,
          valueMin,
          colorMax,
          colorMin,
          dimension,
          height,
          path,
          density,
          heatmapOption,
          points
        } = data;
        this.valueMax = valueMax;
        this.valueMin = valueMin;
        this.colorMax = colorMax;
        this.colorMin = colorMin;
        this.density = density || 1500;
        this.dimension = dimension;
        this.points = points || [];
        this.heatmapOption = heatmapOption;
        if (this.points.length > 0 && !this.basicHeatMap) this.initBasicHeatMap();
        this.height = height || 0;
        this.path = path || [];
        this.alpha = alpha;
        if (this.path.length > 3 && !this.basicHeatMap) this.initBasicHeatMap();
      }
    }
  }
}
