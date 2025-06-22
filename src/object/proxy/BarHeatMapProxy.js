import { Color } from 'three';
import BaseProxy from './BaseProxy';

export default class BarHeatMapProxy extends BaseProxy {
  static type = 'BarHeatMap';

  constructor(app, params) {
    super(app, params);
    this.isBar = true; // 标识
    this.isGraphElement = true;
    this._height = 1;
    this._valueMax = 160;
    this._valueMin = 10;
    this._colorMax = '#FF6000';
    this._colorMin = '#009acf';
    this._columnAlpha = 1;
    this._points = [];
    this._columnWidth = 30; // 柱体宽度
    this._columnGap = 0; // 柱体间隙
    this._columnPaint = 'solid'; // 柱体样式类别，solid：单色着色；linear：线性着色；legend：根据图例颜色区间绘制
    this._columnMinHeight = 10; // 柱体最小高度
    this._columnMaxHeight = 300; // 柱体最大高度
    this._columnType = 'cube'; // 柱体类别
    this._visible = true;
  }

  /**
   * @description 设置点数组
   * @param {Array} value - 点数组
   */
  set points(value) {
    if (this._points === value) return;
    this._points = value;
  }

  get points() {
    return this._points;
  }

  /**
   * @description 设置可见性
   * @param {boolean} value - 是否可见
   */
  set visible(value) {
    this._visible = value;
    this.node.barGroup.visible = value;
  }

  get visible() {
    return this._visible;
  }

  /**
   * @description 设置柱子透明度
   * @param {number} value - 透明度值
   */
  set columnAlpha(value) {
    this._columnAlpha = value;
  }

  get columnAlpha() {
    return this._columnAlpha;
  }

  /**
   * @description 设置柱子宽度
   * @param {number} value - 宽度值
   */
  set columnWidth(value) {
    this._columnWidth = value;
  }

  get columnWidth() {
    return this._columnWidth;
  }

  /**
   * @description 设置柱子间距
   * @param {number} value - 间距值
   */
  set columnGap(value) {
    this._columnGap = value;
  }

  get columnGap() {
    return this._columnGap;
  }

  /**
   * @description 设置柱子材质绘制参数
   * @param {any} value - 绘制参数
   */
  set columnPaint(value) {
    this._columnPaint = value;
  }

  get columnPaint() {
    return this._columnPaint;
  }

  /**
   * @description 设置柱子最小高度
   * @param {number} value - 最小高度
   */
  set columnMinHeight(value) {
    this._columnMinHeight = value;
  }

  get columnMinHeight() {
    return this._columnMinHeight;
  }

  /**
   * @description 设置柱子最大高度
   * @param {number} value - 最大高度
   */
  set columnMaxHeight(value) {
    this._columnMaxHeight = value;
  }

  get columnMaxHeight() {
    return this._columnMaxHeight;
  }

  /**
   * @description 设置柱子类型
   * @param {string} value - 类型字符串
   */
  set columnType(value) {
    this._columnType = value;
  }

  get columnType() {
    return this._columnType;
  }

  /**
   * @description 设置最大值范围
   * @param {number} value - 最大值
   */
  set valueMax(value) {
    this._valueMax = value;
  }

  get valueMax() {
    return this._valueMax;
  }

  /**
   * @description 设置最小值范围
   * @param {number} value - 最小值
   */
  set valueMin(value) {
    this._valueMin = value;
  }

  get valueMin() {
    return this._valueMin;
  }

  /**
   * @description 设置最大颜色
   * @param {string|number} value - 最大颜色
   */
  set colorMax(value) {
    this._colorMax = value;
  }

  get colorMax() {
    return this._colorMax;
  }

  /**
   * @description 设置最小颜色
   * @param {string|number} value - 最小颜色
   */
  set colorMin(value) {
    this._colorMin = value;
  }

  get colorMin() {
    return this._colorMin;
  }

  /**
   * 动态更新 BarHeatMap 的属性
   * @param {Object} newParams - 包含需要更新的属性的对象
   */
  updateProperties(newParams) {
    Object.keys(newParams).forEach(key => {
      if (
        key in this &&
        newParams[key] !== undefined &&
        newParams[key] !== null &&
        newParams[key] !== ''
      ) {
        this[key] = newParams[key];
      }
    });

    // 重新计算范围
    this.valueRange = this.valueMax - this.valueMin;

    // 清空已有的柱体
    this.node.barGroup.clear();

    // 重新初始化柱体图
    this.initBarHeatMap();
  }

  initBarHeatMap() {
    this.count = 0;

    // 根据数据的最大值和最小值计算柱体的颜色和高度
    this.valueRange = this.valueMax - this._valueMin;
    this.colorRange = this.colorMax - this._colorMin;

    for (let i = 0; i < this.points.length; i++) {
      const item = this.points[i];

      // 根据 value 来设置柱体的高度
      const height =
        this._columnMinHeight +
        ((item.value - this._valueMin) / this.valueRange) *
          (this.columnMaxHeight - this.columnMinHeight);

      // 根据 value 来设置柱体的颜色
      const color = this.interpolateColor(item.value);

      const x = item.position[0];
      const z = item.position[1];

      // 使用 createBox 函数创建每个柱体
      this.node.createBox(x, z, this.columnWidth, height, color);

      // 如果有标签，添加标签文字
      // if (item.label && item.label !== '') {
      //   const label = createLabel(item.coord, item.label);
      //   scene.add(label);
      // }

      this.count++;
    }

    this.node.barHeatMap = this.node.barGroup;
  }

  hexToRgb(hex) {
    const sanitizedHex = hex.replace('#', '');
    const bigint = parseInt(sanitizedHex, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  }

  /**
   * 根据数据值计算插值的颜色
   * @param {number} value - 数据点的值
   * @return {Color} - Three.js 的 Color 对象
   */
  interpolateColor = value => {
    const ratio = (value - this.valueMin) / this.valueRange;
    const colorMinRGB = this.hexToRgb(this.colorMin);
    const colorMaxRGB = this.hexToRgb(this.colorMax);

    const r = Math.round((colorMaxRGB.r - colorMinRGB.r) * ratio + colorMinRGB.r);
    const g = Math.round((colorMaxRGB.g - colorMinRGB.g) * ratio + colorMinRGB.g);
    const b = Math.round((colorMaxRGB.b - colorMinRGB.b) * ratio + colorMinRGB.b);

    return new Color(r / 255, g / 255, b / 255);
  };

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
          valueMax,
          valueMin,
          colorMax,
          colorMin,
          points,
          columnAlpha,
          columnWidth,
          columnGap,
          columnPaint,
          columnMinHeight,
          columnMaxHeight,
          columnType
        } = data;
        this.points = points || [];
        this.columnAlpha = columnAlpha || 1;
        this.columnWidth = columnWidth || 10;
        this.columnGap = columnGap || 0;
        this.columnPaint = columnPaint || 'solid';
        this.columnMinHeight = columnMinHeight || 10;
        this.columnMaxHeight = columnMaxHeight || 80;
        this.columnType = columnType || 'cube';
        this.valueMax = valueMax || 250;
        this.valueMin = valueMin || 10;
        this.colorMax = colorMax || '#FF6000';
        this.colorMin = colorMin || '#009acf';

        this.initBarHeatMap();
      }
    }
  }
}
