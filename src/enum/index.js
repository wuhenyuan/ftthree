/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-17 15:49:07
 * @LastEditors: xiejiahao john@frontop.cn
 * @LastEditTime: 2024-05-08 11:25:17
 * @FilePath: \ftthree\src\enum\index.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  ACESFilmicToneMapping,
  LinearToneMapping,
  FrontSide,
  BackSide,
  DoubleSide,
  ClampToEdgeWrapping,
  RepeatWrapping,
  MirroredRepeatWrapping,
  NoColorSpace,
  SRGBColorSpace,
  LinearSRGBColorSpace
  // DisplayP3ColorSpace,
  // LinearDisplayP3ColorSpace
} from 'three';
/**
 * @description 相机类型
 * @enum {string}
 * @readonly
 */
const ProjectionType = {
  /** Orthographic */ Orthographic: 'Orthographic',
  /** Perspective */ Perspective: 'Perspective',
  /** Orthographic */ '2D': '2D',
  /** Perspective */ '3D': '3D'
};

/**
 * The view mode.
 *
 * @enum {string}
 * @readonly
 */
const ViewMode = {
  /** Top */ Top: 'Top',
  /** Bottom */ Bottom: 'Bottom',
  /** Left */ Left: 'Left',
  /** Right */ Right: 'Right',
  /** Front */ Front: 'Front',
  /** Back */ Back: 'Back'
};

/**
 * ToneMappingType
 *
 * @enum {string}
 * @readonly
 */
const ToneMappingType = {
  ACESFilmic: ACESFilmicToneMapping,
  Linear: LinearToneMapping
};

/**
 * 模型动画类型
 *
 * @enum {string}
 * @readonly
 */
const AnimationType = {
  None: 'none',
  Joint: 'joint', // 普通关节动画
  Skin: 'skin', // 蒙皮 骨骼动画
  Morph: 'morph' // 变形动画
};

/**
 * 代理对象类型映射
 *
 * @enum {string}
 * @readonly
 */
const ProxyMappingType = {
  base: 'Base',
  model: 'Model',
  dxfModel: 'DxfModel',
  common: 'Common',
  ambientLight: 'AmbientLight',
  spotLight: 'SpotLight',
  hemiLight: 'HemisphereLight',
  pointLight: 'PointLight',
  directionalLight: 'DirectionalLight',
  spriteLine: 'SpriteLine',
  flowCurve: 'FlowCurve',
  soildLine: 'SoildLine',
  pathPointHeatMap: 'PathPointHeatMap',
  curveLine: 'CurveLine',
  flowLine: 'FlowLine',
  repeatWall: 'RepeatWall',
  riverLine: 'RiverLine',
  simpleRiverLine: 'SimpleRiverLine',
  effectGround: 'EffectGround',
  ftHeatMap: 'BasicHeatMap',
  cubeHeatMap: 'CubeHeatMap',
  icon: 'Icon',
  smoke: 'Smoke',
  fire: 'Smoke',
  fountain: 'Smoke',
  skyFlyLine: 'SkyFlyLine',
  riseCloud: 'RiseCloud',
  weather: 'Weather',
  layer: 'Layer',
  volumeLight: 'VolumeLight',
  group: 'Group',
  lightIcon: 'LightIcon',
  tileSet: 'TileSet',
  pointCloud: 'PointCloud',
  text: 'TextProxy',
  smog: 'Smog',
  material: 'Material',
  projectVideo: 'ProjectVideo',
  guassianSplat: 'GaussianSplattingV2',
  gaussianSplattingV2: 'GaussianSplattingV2',
  vegetation: 'Vegetation',
  vegetationinstance: 'VegetationInstance',
  rectAreaLight: 'RectAreaLight',
  twinIcon: 'TwinIcon',
  twinPanelIcon: 'TwinPanelIcon',
  // particle: 'Particle',
  particle: 'DirectionParticleEmitter',
  circularRepeatWall: 'CircularRepeatWall',
  barHeatMap: 'BarHeatMap',
  periodictable: 'Periodictable',
  weather2: 'Weather2',
  PolygonFace: 'PolygonFace'
};

/**
 * 节点对象类型映射
 *
 * @enum {string}
 * @readonly
 */
const NodeMappingType = {
  model: 'Model', // 模型
  dxfModel: 'DxfModel', // dxf模型
  ambientLight: 'AmbientLight', // 环境光
  spotLight: 'SpotLight',
  hemiLight: 'HemisphereLight',
  pointLight: 'PointLight',
  directionalLight: 'DirectionalLight',
  spriteLine: 'SpriteLine',
  flowCurve: 'FlowCurve',
  soildLine: 'SoildLine',
  pathPointHeatMap: 'PathPointHeatMap',
  curveLine: 'CurveLine',
  flowLine: 'FlowLine',
  repeatWall: 'RepeatWall',
  riverLine: 'RiverLine',
  simpleRiverLine: 'SimpleRiverLine',
  effectGround: 'EffectGround',
  ftHeatMap: 'BasicHeatMap',
  cubeHeatMap: 'CubeHeatMap',
  icon: 'Icon',
  smoke: 'Smoke',
  fire: 'Smoke',
  fountain: 'Smoke',
  skyFlyLine: 'SkyFlyLine',
  riseCloud: 'RiseCloud',
  weather: 'Weather',
  layer: 'Layer',
  volumeLight: 'VolumeLight',
  group: 'Group',
  tileSet: 'TileSet',
  pointCloud: 'PointCloud',
  text: 'Text',
  smog: 'Smog',
  material: 'Material',
  guassianSplat: 'GaussianSplattingV2',
  gaussianSplattingV2: 'GaussianSplattingV2',
  // particle: 'Particle',
  rectAreaLight: 'RectAreaLight',
  twinIcon: 'TwinIcon',
  twinPanelIcon: 'TwinPanelIcon',
  particle: 'DirectionParticleEmitter',
  circularRepeatWall: 'RepeatWall',
  barHeatMap: 'BarHeatMap',
  periodictable: 'Periodictable',
  weather2: 'Weather2',
  PolygonFace: 'PolygonFace',
  vegetation: 'Vegetation',
  vegetationinstance: 'VegetationInstance'
};

/**
 * layer对象映射
 *
 * @enum {string}
 * @readonly
 */
const layerMappingType = {
  modelLayer: 'isModel',
  lightLayer: 'isLight',
  entityLayer: 'isEntityNode',
  spaceEffectLayer: 'isSpaceEffectNode',
  iconLayer: 'isIcon',
  lightIconLayer: 'isLightIcon',
  helperLayer: 'isHelper',
  skyLayer: 'isSkyGroup',
  groupLayer: 'isGroup',
  layer: 'isLayer',
  tileSetLayer: 'is3dTiles',
  pointCloudLayer: 'isPointCloud',
  textLayer: 'isText',
  projectLayer: 'isProjectVideo',
  guassianLayer: 'isGuassianSplat',
  gaussianSplattingLayerV2: 'isGaussianSplattingV2'
};

/**
 * 样式对象类型映射
 *
 * @enum {string}
 * @readonly
 */
const StyleMappingType = {
  Model: 'Standard', // 默认样式
  Common: 'Standard', // 模型子节点默认样式
  Icon: 'Icon', // 图标样式
  LightIcon: 'LightIcon', // 灯光图标样式
  Material: 'Standard',
  TwinIcon: 'TwinIcon', // 孪生图标样式
  TwinPanelIcon: 'TwinPanelIcon' // 孪生面板样式
};

/**
 * 渲染面映射
 *
 * @enum {string}
 * @readonly
 */
const SideMapping = {
  front: FrontSide,
  back: BackSide,
  double: DoubleSide
};

/**
 * uv包裹方式映射
 *
 * @enum {string}
 * @readonly
 */
const WrapMapping = {
  clamp: ClampToEdgeWrapping,
  repeat: RepeatWrapping,
  mirror: MirroredRepeatWrapping,
  default: RepeatWrapping
};

/**
 * 图层分类
 *
 * @enum {string}
 */
const Layers = {
  default: 0,
  visibility: 29, // 物体visible设置，射线相机都不可见
  hidden: 30, // 隐藏物体，射线相机都不可见
  ignoreRaycast: 31, // 射线不做检测物体，相机可见
  glow: 1, // 辉光物体
  ao: 3, // 不生成ao物体
  // outline: 2,  // outline Layer,
  disableBloomOcclusion: 4, // 不遮挡辉光物体
  csm: 5 // csm 渲染标记
};

/**
 * 输出色彩空间
 *
 * @enum {string}
 */
const OutputColorSpace = {
  none: NoColorSpace,
  srgb: SRGBColorSpace,
  'srgb-linear': LinearSRGBColorSpace
  // 'display-p3': DisplayP3ColorSpace,
  // 'display-p3-linear': LinearDisplayP3ColorSpace
};

const Luts = {
  'Arabica 12': null, // 暮光
  'Chemical 168': null, // 青松
  'Clayton 33': null, // 灰度
  'Django 25': null, // 老街
  'Faded 47': null, // 褪色
  'Fusion 88': null, // 庞贝城
  'Hyla 68': null, // 粉黛
  'Lenox 340': null, // 碧波
  'Lucky 64': null, // 白日梦
  'Paladin 1875': null, // 沙尘暴
  'Pasadena 21': null, // 西西里
  'Pitaya 15': null, // 莫奈
  'Sprocket 231': null, // 江南
  'Teigen 28': null, // 糖果
  'Zeke 39': null // 暗房
};

const PostEffectType = {
  smaa: ['smaaPass'],
  msaa: [],
  fxaa: ['fxaaPass'],
  // ✅ bloom: 渲染辉光 → 混合
  bloom: ['baseBloomPass', 'bloomPass'],
  globalBloom: ['globalBloomPass'],
  lightBloom: ['lightBloomPass'],
  godRay: ['godRayPass'],
  lut: ['lutPass'],
  outline: ['outlinePass'],
  ssao: ['depthPass', 'ssaoPass'],
  blur: ['savePass', 'blurTexturePass', 'blurPass'],
  dof: ['dofPass'],
  colorCorrect: ['colorCorrectPass'],
  // ssr: ['depthSSRPass', 'ssrPass'],
  ssr: ['ssrPass'],
  normal: ['normalSsrPass'],
  flow: ['flowPass'],
  // gtao: ['gtaoPass', 'outputPass'],
  gtao: ['gtaoPass'],
  sweepTop: ['sweepLightFromTopBPass'],
  renderPass: ['renderPass'],
  toneMapping: ['toneMappingPass'],
  cacheBuffer: ['cacheBufferPass'],
  sharpen: ['sharpenPass'],
  lightShaft: ['lightShaftPass'],
  lensflare: ['lensflarePass'],
  perspective: ['perspectivePass']
};

const MOUSE = {
  LEFT: 0,
  MIDDLE: 1,
  RIGHT: 2,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  NONE: -1
};

const TransformModeMap = {
  translate: 'position',
  rotate: 'rotation',
  scale: 'scale'
};

// 设备像素比
const PixelRatioQuality = {
  original: 1.0,
  high: 1.0,
  medium: 0.75,
  low: 0.5
};

const PublishQuality = {
  medium: {
    resolution: 'medium', // 'original', 'high', 'medium' 'low'
    effect: 'original', // 'original', 'none'
    shadow: 'medium', // 'original', 'high','medium'  'low' 'none'
    texture: 'medium' // 'original','high', 'medium'  'low'
  },
  high: {
    resolution: 'high', // 'original', 'high', 'medium' 'low'
    effect: 'high', // 'original', 'none'
    shadow: 'high', // 'original', 'high','medium'  'low' 'none'
    texture: 'high' // 'original','high', 'medium'  'low'
  },
  low: {
    resolution: 'low', // 'original', 'high', 'medium' 'low'
    effect: 'low', // 'original', 'none'
    shadow: 'low', // 'original', 'high','medium'  'low' 'none'
    texture: 'low' // 'original','high', 'medium'  'low'
  },
  original: {
    resolution: 'original', // 'original', 'high', 'medium' 'low'
    effect: 'original', // 'original', 'none'
    shadow: 'original', // 'original', 'high','medium'  'low' 'none'
    texture: 'original' // 'original','high', 'medium'  'low'
  }
};

const Performance = {
  type: 'merge', // none,instance,merge
  num: 10 // 合并数量判断
};

// 阴影贴图质量
const ShadowMapQuality = {
  original: [8192, 8192], // 原始质量
  high: [4196, 4196],
  medium: [2048, 2048],
  low: [1024, 1024],
  none: [0, 0]
};

const MatrixAutoUpdate = false;

export {
  ProjectionType,
  ViewMode,
  ToneMappingType,
  AnimationType,
  ProxyMappingType,
  layerMappingType,
  NodeMappingType,
  SideMapping,
  WrapMapping,
  StyleMappingType,
  Layers,
  OutputColorSpace,
  Luts,
  PostEffectType,
  MOUSE,
  TransformModeMap,
  PixelRatioQuality,
  ShadowMapQuality,
  MatrixAutoUpdate,
  PublishQuality,
  Performance
};
