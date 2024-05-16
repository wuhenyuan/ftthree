import BaseProxy from '../BaseProxy';

export default class BasicHeatMapProxy extends BaseProxy {
  static type = 'BasicHeatMap';

  constructor(app, params) {
    super(app, params);
    this.isBasicHeatMap = true; // 标识
    this.isGraphElement = true;
    this._dimension = null;
    this._height = null;
    this._size = null;
    this._tempSize = null;
    this._path = [1, 0, 0, -1, 0, 0];
  }

  get basicHeatMap() {
    return this.node?.basicHeatMap;
  }

  /**
   * 设置/获取速度
   */
  set dimension(value) {
    this._dimension = value;
    if (this.basicHeatMap) {
      this.node.remove(this.basicHeatMap);
      this.initBasicHeatMap();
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
    if (!this.points && value.length > 3) this.initBasicHeatMap();
    if (this.basicHeatMap) {
      // this.node.remove(this.basicHeatMap);
      // this.initBasicHeatMap();
      // this.basicHeatMap = null;
      // this.removeNode(this.node);
      // this.node = null;
      // this.deserialize({ ...this.data, path: value });

      this.updateSize();
      this.basicHeatMap.scale.x = this._tempSize.x / this._size.x;
      this.basicHeatMap.scale.y = this._tempSize.z / this._size.z;
      this.basicHeatMap.updateMatrixWorld(true);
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

  updateSize() {
    this._tempSize = this.node.getSize(this.path);
  }

  getPoints() {
    this.updateSize();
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

  initBasicHeatMap() {
    if (!this.points) this.getPoints();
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

    this.node.creatHeatMap({
      points,
      heatmapCanvans,
      boundaryWidth,
      boundaryHeight,
      max,
      heatmapOption: this.heatmapOption,
      height: this.height,
      dimension: this.dimension
    });
    // this.basicHeatMap.rotateX(Math.PI / 2);
    this.basicHeatMap.rotateX(-Math.PI / 2);
    this.basicHeatMap.position.y = 0.1;

    this.basicHeatMap.renderOrder = 1;

    // 同步点集尺寸，方便后续修改mesh尺寸
    this.basicHeatMap.geometry.computeBoundingBox();
    this.basicHeatMap.geometry.boundingBox.getSize(this._tempSize);
    this.basicHeatMap.geometry.scale(
      this._size.x / this._tempSize.x,
      this._size.z / this._tempSize.y,
      this._tempSize.z
    );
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
        const { dimension, height, path, density, heatmapOption } = data;
        this.dimension = dimension;
        this.height = height;
        this.path = path;
        this.density = density || 1500;
        this.heatmapOption = heatmapOption;
        if (this.path.length > 3) this.initBasicHeatMap();
      }
    }
  }
}
