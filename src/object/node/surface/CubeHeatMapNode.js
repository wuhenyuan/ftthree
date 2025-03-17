import { Vector3, Mesh, PlaneGeometry, Texture, ShaderMaterial, Color } from 'three';
import Heatmap from 'heatmap.js';
import Box3Mixin from '../../box/Box3Mixin';
import BaseNode from '../BaseNode';

// 参数配置
const Config = {
  maxOpacity: 0.95, // 热力图最大透明度
  blur: 0.95, // 模糊程度
  density: 1000, // 网格密度
  opacity: 0.9, // 透明度 0~1
  precision: 0.1, // 网格精度 范围0.1~1
  height: 100, // 最大高度
  colorType: 'blackbody', // rainbow cooltowarm blackbody grayscale custom(自定义)
  colorStep: [
    [0, '#fffff'],
    [1, '#000000']
  ], // 自定义颜色
  path: [
    // 经度 维度 权重比(height百分比) 半径
    -69, -84, 32, 60
  ],
  wireframe: false // 是否线框模式
};
const heatVertex = `
      uniform sampler2D heightMap;
      uniform float heightRatio;
      uniform float maxValue;
      uniform float maxOpacity;
      
      varying vec2 vUv;
      void main() {
          vUv = uv;
          vec3 pos = position;
          vec4 color = texture2D(heightMap, vUv);
          pos.z = abs(maxValue - 0.) * (color.a / maxOpacity) * heightRatio;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
      }
  `;

const heatFragment = `
      uniform sampler2D heightMap;
      uniform float opacity;
      uniform float maxOpacity;
      varying vec2 vUv;
  
      void main() {
          vec4 colorBase = texture2D(heightMap, vUv);
          gl_FragColor = vec4(colorBase.rgb, colorBase.a / maxOpacity * opacity);
      }
  `;

const ColorMapKeywords = {
  rainbow: [
    [0, 255],
    [0.2, 65535],
    [0.5, 65280],
    [0.8, 16776960],
    [1, 16711680]
  ],
  cooltowarm: [
    [0, 3952322],
    [0.2, 10206463],
    [0.5, 14474460],
    [0.8, 16163717],
    [1, 11797542]
  ],
  blackbody: [
    [0, 0],
    [0.2, 7864320],
    [0.5, 15086080],
    [0.8, 16776960],
    [1, 16777215]
  ],
  grayscale: [
    [0, 0],
    [0.2, 4210752],
    [0.5, 8355712],
    [0.8, 12566463],
    [1, 16777215]
  ]
};

const _tempBox3 = new Box3Mixin();
const _tempSize = new Vector3();
const _tempCenter = new Vector3();
const _tempV3 = new Vector3();

export default class CubeHeatMapNode extends BaseNode {
  static type = 'CubeHeatMap';

  constructor(...args) {
    super(...args);
    this.isCubeHeatMapNode = true;
    this.isEntityNode = true;
    this._cubeHeatMap = null;
    this._path = [
      // 经度 维度 权重比 半径
    ];
    this._height = null;
  }

  get cubeHeatMap() {
    return this._cubeHeatMap;
  }

  set cubeHeatMap(value) {
    this._cubeHeatMap = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  /**
   * 设置/获取坐标数组  经度 维度 权重比 半径
   */
  set path(value) {
    this._path = value || [];
  }

  get path() {
    return this._path;
  }

  /**
   * 设置/获取高度
   */
  set height(value) {
    this._height = value;
  }

  get height() {
    return this._height;
  }

  getPoints(path) {
    const points = [];
    // 求最大最小经纬度
    let minX = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxZ = -Infinity;

    for (let i = 0; i < path.length; i += 4) {
      _tempV3.fromArray([path[i], 0, path[i + 1]]);
      const v = _tempV3.clone();
      v.h = path[i + 2]; // 高度权重比
      v.r = path[i + 3]; // 半径
      points.push(v);
      if (v.x - v.r * 2 < minX) minX = v.x - v.r * 2;
      if (v.z - v.r * 2 < minZ) minZ = v.z - v.r * 2;
      if (v.x + v.r * 2 > maxX) maxX = v.x + v.r * 2;
      if (v.z + v.r * 2 > maxZ) maxZ = v.z + v.r * 2;
    }
    this.points = points;
    _tempBox3.set(new Vector3(minX, 0, minZ), new Vector3(maxX, 0, maxZ));
    _tempBox3.getSize(_tempSize);
    _tempBox3.getCenter(_tempCenter);
    this._center = [_tempCenter.x, _tempCenter.z];

    this._position = [_tempCenter.x, _tempCenter.y + 0.1, _tempCenter.z];
    // if (this.cubeHeatMap)
    // this._position = [
    //   this.position.x + _tempCenter.x,
    //   _tempCenter.y + 0.1,
    //   this.position.z + _tempCenter.z
    // ];

    this._range = _tempSize.x > _tempSize.z ? _tempSize.x : _tempSize.z;

    this.getRange();
  }

  getRange() {
    const range = this._range;
    const xRange = Math.floor(range);
    const zRange = Math.floor(range);

    this.size = [xRange, this.height, zRange];
  }

  // 获取颜色阶数
  getColorStep(type, customColorMap, count = 32) {
    const colormap = type === 'custom' ? customColorMap : ColorMapKeywords[type];
    if (!colormap || !colormap.length) return undefined;
    const step = 1 / count;
    const minColor = new Color();
    const maxColor = new Color();

    const colorStep = {};

    colorStep[0] = `#${new Color(colormap[0][1]).getHexString()}`;
    for (let i = 1; i < count; i += 1) {
      const alpha = i * step;

      for (let j = 0; j < colormap.length - 1; j++) {
        if (alpha > colormap[j][0] && alpha <= colormap[j + 1][0]) {
          const min = colormap[j][0];
          const max = colormap[j + 1][0];

          minColor.set(colormap[j][1]);
          maxColor.set(colormap[j + 1][1]);

          const color = new Color().lerpColors(minColor, maxColor, (alpha - min) / (max - min));

          colorStep[alpha] = `#${color.getHexString()}`;
        }
      }
    }

    colorStep[1] = `#${new Color(colormap[colormap.length - 1][1]).getHexString()}`;
    return colorStep;
  }

  updateGeometry(segments) {
    if (this.cubeHeatMap.geometry._segments !== segments) {
      this.cubeHeatMap.geometry.dispose();
      // 直接赋值geometry会更新失败
      // this.cubeHeatMap.geometry = new PlaneGeometry(1, 1, segments, segments);
      // this.cubeHeatMap.geometry._segments = segments;

      const geometry = new PlaneGeometry(1, 1, segments, segments);
      geometry._segments = segments;
      this.cubeHeatMap = new Mesh(geometry, this.material);
      this.cubeHeatMap.rotateX(-Math.PI / 2);
    }
  }

  updatePositionData() {
    const { points, size, height, _center } = this;
    const center = (points.length === 1 ? [points[0].x, points[0].z] : _center) || [0, 0];
    const result = [];
    const xValue = [];
    const yValue = [];

    points.forEach(pos => {
      let r = (pos.r / size[0]) * 400;
      if (r < 1) r = 1;
      const data = {
        x: Math.floor(((pos.x - center[0] + size[0] / 2) / size[0]) * 400),
        y: Math.floor(((pos.z - center[1] + size[2] / 2) / size[2]) * 400),
        value: (pos.h / 100) * height,
        radius: (pos.r / size[0]) * 400
      };
      xValue.push(data.x);
      yValue.push(data.y);
      result.push(data);
    });

    const data2 = {
      data: result,
      min: 0,
      max: height
    };

    this.heatmapInstance.setData(data2);
    this.updateScale();
  }

  setMapInstance(config, canvas) {
    this.getPoints(config?.path || this.path);

    if (!this.heatmapInstance) {
      this.heatmapInstance = Heatmap.create({
        container: canvas,
        minOpacity: 0,
        maxOpacity: config.maxOpacity
      });
    }

    if (this.dataMin !== 0) {
      this.heatmapInstance.setDataMin(0);
      this.dataMin = 0;
    }

    if (this.dataMax !== this.height) {
      this.heatmapInstance.setDataMax(this.height || 0x64);
      this.dataMax = this.height;
    }

    this.updatePositionData();
  }

  updateScale() {
    if (this.cubeHeatMap) {
      const range = Math.floor(this._range);
      this.cubeHeatMap.scale.set(range, range, 1);
      this.cubeHeatMap.material.uniforms.heightMap.value.needsUpdate = true;
      this.cubeHeatMap.material.uniforms.maxValue.value = this.height;
      this.cubeHeatMap.position.set(...this._position);
      // this.cubeHeatMap.material.uniforms.opacity.value = this.opacity;
    }
  }

  creatHeatMap(config) {
    const opts = { ...Config, ...config };

    // const _config = {};
    // // 是否自定义颜色类型，自定义类型使用opts.colorStep
    // _config.gradient = this.getColorStep(opts.colorType, opts.colorStep);
    // _config.minOpacity = 0;
    // _config.maxOpacity = opts.maxOpacity;
    // _config.blur = opts.blur;

    // this.heatmapInstance._renderer.updateConfig(_config);

    const heatMap = new Texture(this.heatmapInstance._renderer.canvas);

    const material = new ShaderMaterial({
      uniforms: {
        heightMap: { value: heatMap },
        heightRatio: { value: 1 },
        maxValue: { value: opts.height },
        maxOpacity: { value: opts.maxOpacity },
        opacity: { value: opts.opacity }
      },
      vertexShader: heatVertex,
      fragmentShader: heatFragment,
      transparent: true,
      depthWrite: false,
      side: 2
    });
    this.material = material;

    const segments = Math.floor(opts.density * Math.max(opts.precision, 0.1));

    const geometry = new PlaneGeometry(1, 1, segments, segments);
    geometry._segments = segments;
    this.cubeHeatMap = new Mesh(geometry, material);
    this.cubeHeatMap.rotateX(-Math.PI / 2);
    this.updateScale();
    // eslint-disable-next-line no-param-reassign
    // canvas.style.display = 'none';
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
