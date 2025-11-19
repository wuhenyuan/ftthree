import {
  Vector3,
  MeshBasicMaterial,
  Mesh,
  PlaneGeometry,
  Texture,
  LinearFilter,
  SRGBColorSpace,
  DoubleSide,
  UniformsUtils,
  UniformsLib,
  ShaderMaterial,
  Color,
  Box3
} from 'three';

import Heatmap from 'heatmap.js';
import Box3Mixin from '../../box/Box3Mixin';
import BaseNode from '../BaseNode';

const vertexShader = `
        uniform sampler2D heightMap;
        uniform float heightRatio;
        varying vec2 vUv;
        varying float hValue;
        varying vec3 cl;
        void main() {
			    vUv = uv;
			    vec3 pos = position;
		        cl = texture2D(heightMap, vUv).rgb;
		        hValue = texture2D(heightMap, vUv).r;
		        pos.z = hValue * heightRatio;
		        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
		    }
      `;

const fragmentShader = `
        varying float hValue;
        varying vec3 cl;
        void main() {
          float v = abs(hValue - 1.);
          gl_FragColor = vec4(cl, .8 - v * v) ;
		    }
      `;

const colorSpace = {
  '.1': '#00008B',
  '.25': '#00FF00',
  '.5': '#00FF00',
  '.55': '#FFFF33',
  // '.75': '#FF6600',
  '.8': '#FF3333'
};

const _tempBox3 = new Box3Mixin();
const _tempSize = new Vector3();

export default class BasicHeatMapNode extends BaseNode {
  static type = 'BasicHeatMap';

  constructor(...args) {
    super(...args);
    this.isBasicHeatMapNode = true;
    this.isEntityNode = true;
    this._basicHeatMap = null;
    this._points = [];
  }

  get points() {
    return this._points;
  }

  set points(value) {
    this._points = value;
  }

  get basicHeatMap() {
    return this._basicHeatMap;
  }

  set basicHeatMap(value) {
    this._basicHeatMap = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  getSize(path) {
    _tempBox3.setFromPoints([new Vector3().fromArray(path, 0), new Vector3().fromArray(path, 3)]);
    _tempBox3.getSize(_tempSize);
    return _tempSize;
  }

  getPointsSize(points) {
    const box = new Box3();

    points.forEach(pointData => {
      let x;
      let y;

      if (Array.isArray(pointData)) {
        [x, y] = pointData;
      } else if (pointData && typeof pointData === 'object') {
        if (Number.isFinite(pointData.x) && Number.isFinite(pointData.y)) {
          ({ x, y } = pointData);
        } else if (Array.isArray(pointData.coordinates)) {
          [x, y] = pointData.coordinates;
        } else if (Array.isArray(pointData.position)) {
          [x, y] = pointData.position;
        }
      }

      if (!Number.isFinite(x) || !Number.isFinite(y)) return;

      const point = new Vector3(x, 0, y);
      box.expandByPoint(point);
    });

    if (box.isEmpty()) {
      return new Vector3();
    }

    const size = new Vector3();
    box.getSize(size);

    return size;
  }

  get2DMesh(texture, width, height) {
    const material = new MeshBasicMaterial({
      map: texture,
      // color: new Color('#00ff00'),
      transparent: true,
      opacity: 1,
      side: DoubleSide
    });
    const geometry = new PlaneGeometry(width, height);
    return { material, geometry };
  }

  get3DMesh(uniforms, width, height) {
    const material = new ShaderMaterial({
      side: DoubleSide,
      uniforms: UniformsUtils.merge([UniformsLib.fog, uniforms]),
      vertexShader,
      fragmentShader,
      transparent: true,
      fog: true
    });
    const safeWidth = Number.isFinite(width) && Math.abs(width) > 0 ? Math.abs(width) : 1;
    const safeHeight =
      Number.isFinite(height) && Math.abs(height) > 0 ? Math.abs(height) : safeWidth;
    const widthSegments = 1e3;
    const desiredHeightSegments = Math.floor((widthSegments / safeWidth) * safeHeight);
    const clampedHeightSegments = Math.max(1, Math.min(2048, desiredHeightSegments || 1));
    const geometry = new PlaneGeometry(safeWidth, safeHeight, widthSegments, clampedHeightSegments);
    return { material, geometry };
  }

  createHeatMap({
    points,
    heatmapCanvans,
    boundaryWidth: width,
    boundaryHeight: height,
    max,
    heatmapOption,
    height: meshHeight,
    dimension,
    valueMax,
    valueMin,
    colorMax,
    colorMin
  }) {
    // const gradientColors = {
    //   '.1': colorMin || '#009acf',
    //   '.5': '#FFFF33',
    //   '.8': colorMax || '#FF6000'
    // };
    const gradientColors = {
      '.1': colorMin || '#009acf',
      '.3': '#00FF00',
      '.5': '#FFFF33',
      '.7': '#FF6600',
      '.9': colorMax || '#FF3333'
    };
    const heatmapInstance = Heatmap.create({
      container: heatmapCanvans,
      blur: heatmapOption ? heatmapOption.blur : '.8',
      radius: heatmapOption ? heatmapOption.radius : 38,
      valueField: heatmapOption ? heatmapOption.valueField : 'value',
      gradient: heatmapOption && heatmapOption.gradient ? heatmapOption.gradient : gradientColors
    });
    // heatmapInstance.setData(heatMapData);
    heatmapInstance.setData({
      max: max || valueMax,
      min: max ? 0 : valueMin,
      data: points.map(p => ({
        x: p.x,
        y: p.y,
        value: p.value
      }))
    });
    heatmapInstance.repaint();
    this.heatmapInstance = heatmapInstance;

    const { canvas } = heatmapInstance._renderer;

    const textureWidth = canvas.width;
    const textureHeight = canvas.height;

    const texture = new Texture(canvas);
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.colorSpace = SRGBColorSpace;

    const safeWidth = Number.isFinite(width) && Math.abs(width) > 0 ? Math.abs(width) : 1;
    const safeHeight =
      Number.isFinite(height) && Math.abs(height) > 0 ? Math.abs(height) : safeWidth;

    const textureAspectRatio = textureWidth / textureHeight;
    const geometryAspectRatio = safeWidth / safeHeight;

    let adjustedWidth = safeWidth;
    let adjustedHeight = safeHeight;

    if (textureAspectRatio > geometryAspectRatio) {
      adjustedHeight = width / textureAspectRatio;
    } else {
      adjustedWidth = height * textureAspectRatio;
    }

    if (dimension === '2d') {
      const { material, geometry } = this.get2DMesh(texture, adjustedWidth, adjustedHeight);

      texture.needsUpdate = true;
      this.basicHeatMap = new Mesh(geometry, material);
    } else {
      const uniforms = {
        heightMap: { value: texture },
        heightRatio: { value: meshHeight }
      };
      const { material, geometry } = this.get3DMesh(uniforms, adjustedWidth, adjustedHeight);
      texture.needsUpdate = true;
      this.basicHeatMap = new Mesh(geometry, material);
    }
  }

  // updateHeatMap({ valueMax, valueMin, colorMax, colorMin, radius, blur, points }) {
  //   // 更新实例属性
  //   if (valueMax !== undefined) this.valueMax = valueMax;
  //   if (valueMin !== undefined) this.valueMin = valueMin;
  //   if (colorMax !== undefined) this.colorMax = colorMax;
  //   if (colorMin !== undefined) this.colorMin = colorMin;
  //   if (points !== undefined) this.points = points;

  //   const heatMapData = {
  //     max: this.valueMax,
  //     min: this.valueMin,
  //     data: this.points.map(p => ({
  //       x: p.x + 200, // 偏移点
  //       y: p.y + 150,
  //       value: p.value
  //     }))
  //   };

  //   this.heatmapInstance.setData(heatMapData);

  //   const gradientColors = {
  //     '.1': this.colorMin || '#009acf',
  //     '.3': '#00FF00',
  //     '.5': '#FFFF33',
  //     '.7': '#FF6600',
  //     '.9': this.colorMax || '#FF3333'
  //   };

  //   const updatedConfig = { gradient: gradientColors };
  //   if (radius !== undefined) updatedConfig.radius = radius;
  //   if (blur !== undefined) updatedConfig.blur = blur;

  //   this.heatmapInstance.configure(updatedConfig);
  //   this.heatmapInstance.repaint();

  //   this.updateTexture();
  // }
  updateHeatMap({ valueMax, valueMin, colorMax, colorMin, radius, blur, points }) {
    // 更新实例属性
    if (valueMax !== undefined) this.valueMax = valueMax;
    if (valueMin !== undefined) this.valueMin = valueMin;
    if (colorMax !== undefined) this.colorMax = colorMax;
    if (colorMin !== undefined) this.colorMin = colorMin;
    if (points !== undefined) this.points = points;

    // 如果需要更新 radius 或 blur，重建 heatmapInstance
    if (radius !== undefined || blur !== undefined) {
      const gradientColors = {
        '.1': this.colorMin || '#009acf',
        '.3': '#00FF00',
        '.5': '#FFFF33',
        '.7': '#FF6600',
        '.9': this.colorMax || '#FF3333'
      };

      const newConfig = {
        container: this.heatmapInstance._renderer.canvas.parentElement,
        radius: radius || this.heatmapInstance._config.radius,
        blur: blur || this.heatmapInstance._config.blur,
        gradient: gradientColors
      };

      // 销毁旧实例
      this.heatmapInstance._renderer.canvas.parentElement.innerHTML = ''; // 清空旧容器
      this.heatmapInstance = Heatmap.create(newConfig); // 创建新实例
    }

    // 更新数据
    const heatMapData = {
      max: this.valueMax,
      min: this.valueMin,
      data: this.points.map(p => ({
        x: p.x + 200, // 偏移点
        y: p.y + 150,
        value: p.value
      }))
    };

    this.heatmapInstance.setData(heatMapData);
    this.heatmapInstance.repaint();

    // 更新纹理
    this.updateTexture();
  }

  updateTexture() {
    if (this.basicHeatMap) {
      // 销毁旧的纹理
      if (this.basicHeatMap.material.map) {
        this.basicHeatMap.material.map.dispose();
      }

      // 创建新的纹理并赋值
      const texture = new Texture(this.heatmapInstance._renderer.canvas);
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.colorSpace = SRGBColorSpace;
      texture.needsUpdate = true;

      // 替换材质的 map 属性
      this.basicHeatMap.material.map = texture;

      // 确保材质更新
      this.basicHeatMap.material.needsUpdate = true;
    }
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
  deserialize(data) {
    super.deserialize(data);
  }
}
