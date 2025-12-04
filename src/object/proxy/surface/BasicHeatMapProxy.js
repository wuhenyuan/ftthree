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

  /**
   * @description 设置点数组
   * @param {Array} data
   */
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
   * @description 设置/获取速度维度
   * @param {string} value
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
   * @description 设置路径坐标数组
   * @param {Array} value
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
   * @description 设置高度
   * @param {number} value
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
   * @description 设置密度
   * @param {number} value
   */
  set density(value) {
    this._density = value;
    if (this.path.length > 3) this.getPoints();
  }

  get density() {
    return this._density;
  }

  /**
   * @description 设置透明度
   * @param {number} value
   */
  set alpha(value) {
    this._alpha = value;
  }

  get alpha() {
    return this._alpha;
  }

  /**
   * @description 设置最大值
   * @param {number} value
   */
  set valueMax(value) {
    this._valueMax = value;
  }

  get valueMax() {
    return this._valueMax;
  }

  /**
   * @description 设置最小值
   * @param {number} value
   */
  set valueMin(value) {
    this._valueMin = value;
  }

  get valueMin() {
    return this._valueMin;
  }

  /**
   * @description 设置最大颜色
   * @param {string|number} value
   */
  set colorMax(value) {
    this._colorMax = value;
  }

  get colorMax() {
    return this._colorMax;
  }

  /**
   * @description 设置最小颜色
   * @param {string|number} value
   */
  set colorMin(value) {
    this._colorMin = value;
  }

  get colorMin() {
    return this._colorMin;
  }

  /**
   * @description 根据路径或点数组更新热力图尺寸，调整basicHeatMap的缩放比例
   */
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

  /**
   * @description 根据密度值随机生成热力图点数据，更新points属性
   */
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

  /**
   * @description 更新热力图的相关参数
   * @param {Object} options - 配置参数
   * @param {number} [options.valueMax] - 最大值
   * @param {number} [options.valueMin] - 最小值
   * @param {string|number} [options.colorMax] - 最大颜色
   * @param {string|number} [options.colorMin] - 最小颜色
   * @param {number} [options.radius] - 点半径
   * @param {number} [options.blur] - 模糊度
   * @param {Array} [options.points] - 点数据数组
   */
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

  /**
   * @description 初始化基础热力图，创建画布元素并计算点的边界和最大值
   * 根据传入的 isUpdate 参数决定是否重新计算点数据和尺寸
   * 并调用节点的 createHeatMap 方法创建热力图对象
   *
   * @param {boolean} [isUpdate=false] - 是否为更新热力图，默认为 false
   */
  initBasicHeatMap(isUpdate = false) {
    if (!this.points.length) {
      this.getPoints();
    }

    const points = [];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxValue = -Infinity;

    const extractCoordinate = point => {
      if (!point) return null;
      if (Array.isArray(point.coordinates)) return point.coordinates;
      if (Array.isArray(point.position)) return point.position;
      if (Array.isArray(point)) return point;
      if (Number.isFinite(point.x) && Number.isFinite(point.y)) return [point.x, point.y];
      return null;
    };

    const extractValue = point => {
      if (!point) return 0;
      if (Number.isFinite(point.value)) return point.value;
      if (point.properties && Number.isFinite(point.properties.value))
        return point.properties.value;
      return 0;
    };

    this.points.forEach(point => {
      const coords = extractCoordinate(point);
      if (!coords) return;
      const [x, y] = coords;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
      maxValue = Math.max(maxValue, extractValue(point));
    });

    const rawBoundaryWidth = maxX - minX;
    const rawBoundaryHeight = maxY - minY;
    const boundaryWidth = rawBoundaryWidth <= 0 ? 1 : rawBoundaryWidth;
    const boundaryHeight = rawBoundaryHeight <= 0 ? 1 : rawBoundaryHeight;

    const maxBoundary = Math.max(boundaryWidth, boundaryHeight);
    const preferredTextureSize = this.heatmapOption?.textureSize ?? 1024;
    const clampedBaseSize = Math.min(2048, Math.max(256, preferredTextureSize));
    const pixelsPerUnit = maxBoundary > 0 ? clampedBaseSize / maxBoundary : clampedBaseSize;
    const textureWidth = Math.max(64, Math.round(boundaryWidth * pixelsPerUnit));
    const textureHeight = Math.max(64, Math.round(boundaryHeight * pixelsPerUnit));

    const heatmapCanvans = document.createElement('div');
    heatmapCanvans.style.width = `${textureWidth}px`;
    heatmapCanvans.style.height = `${textureHeight}px`;
    heatmapCanvans.style.display = 'none';
    heatmapCanvans.style.position = 'absolute';
    heatmapCanvans.style.top = '0';
    heatmapCanvans.style.left = '0';
    const app = document.querySelector('body');
    app.appendChild(heatmapCanvans);

    this.heatmapCanvans = heatmapCanvans;

    this.points.forEach(point => {
      const coords = extractCoordinate(point);
      if (!coords) return;
      const [x, y] = coords;
      const value = extractValue(point);

      const normalizedX = x - minX;
      const normalizedY = y - minY;

      const ratioX = rawBoundaryWidth <= 0 ? 0.5 : normalizedX / rawBoundaryWidth;
      const ratioY = rawBoundaryHeight <= 0 ? 0.5 : normalizedY / rawBoundaryHeight;

      points.push({
        x: Math.max(0, Math.min(1, ratioX)) * textureWidth,
        y: (1 - Math.max(0, Math.min(1, ratioY))) * textureHeight,
        value
      });
    });

    this.heatMapInfo = {
      points,
      boundaryWidth,
      boundaryHeight,
      max: maxValue === -Infinity ? 0 : maxValue,
      origin: { minX, minY },
      textureWidth,
      textureHeight
    };

    this.node.createHeatMap({
      points: this.heatMapInfo.points,
      heatmapCanvans,
      boundaryWidth: this.heatMapInfo.boundaryWidth,
      boundaryHeight: this.heatMapInfo.boundaryHeight,
      max: this.heatMapInfo.max,
      heatmapOption: this.heatmapOption,
      height: this.height,
      dimension: this.dimension,
      valueMax: this.valueMax,
      valueMin: this.valueMin,
      colorMax: this.colorMax,
      colorMin: this.colorMin
    });

    this.basicHeatMap.rotateX(-Math.PI / 2);

    // In 3D mode, offset Y position upward by height so the base stays at the original 2D position
    const yOffset = this.dimension === '3d' ? this.height : 0;

    const hasPath = this.path.length >= 6;
    if (hasPath) {
      const start = { x: this.path[0], y: this.path[1], z: this.path[2] };
      const end = { x: this.path[3], y: this.path[4], z: this.path[5] };
      this.basicHeatMap.position.set(
        (start.x + end.x) / 2,
        (start.y + end.y) / 2 + 0.1 + yOffset,
        (start.z + end.z) / 2
      );
    } else if (Number.isFinite(minX) && Number.isFinite(minY)) {
      this.basicHeatMap.position.x = minX + rawBoundaryWidth / 2;
      this.basicHeatMap.position.z = minY + rawBoundaryHeight / 2;
      this.basicHeatMap.position.y = 0.1 + yOffset;
    } else {
      this.basicHeatMap.position.y = 0.1 + yOffset;
    }

    this.basicHeatMap.renderOrder = 1;

    this.basicHeatMap.geometry.computeBoundingBox();
    if (hasPath) {
      this._tempSize = this.node.getSize(this.path);
    } else {
      const impliedPath = [minX, 0, minY, minX + rawBoundaryWidth, 0, minY + rawBoundaryHeight];
      this._tempSize = this.node.getSize(impliedPath);
    }
    this._size = this._tempSize.clone();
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
