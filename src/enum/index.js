/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-17 15:49:07
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-19 14:52:40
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
  LinearSRGBColorSpace,
  DisplayP3ColorSpace,
  LinearDisplayP3ColorSpace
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
  common: 'Common',
  ambientLight: 'AmbientLight',
  spotLight: 'SpotLight',
  hemiLight: 'HemisphereLight',
  pointLight: 'PointLight',
  directionalLight: 'DirectionalLight',
  spriteLine: 'SpriteLine',
  flowCurve: 'FlowCurve',
  soildLine: 'SoildLine'
};

/**
 * 节点对象类型映射
 *
 * @enum {string}
 * @readonly
 */
const NodeMappingType = {
  model: 'ModelNode', // 模型
  ambientLight: 'AmbientLight', // 环境光
  spotLight: 'SpotLight',
  hemiLight: 'HemisphereLight',
  pointLight: 'PointLight',
  directionalLight: 'DirectionalLight',
  spriteLine: 'SpriteLine',
  flowCurve: 'FlowCurve',
  soildLine: 'SoildLine',
  ocean: 'OceanNode'
};

/**
 * 样式对象类型映射
 *
 * @enum {string}
 * @readonly
 */
const StyleMappingType = {
  Model: 'Standard', // 默认样式
  Common: 'Standard' // 模型子节点默认样式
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
  ignoreRaycast: 31 // 射线不做检测物体，相机可见
};


/**
 * 输出色彩空间
 *
 * @enum {string}
 */
const OutputColorSpace = {
  'none':NoColorSpace,
  'srgb':SRGBColorSpace,
 'srgb-linear' :LinearSRGBColorSpace,
  'display-p3':DisplayP3ColorSpace,
  'display-p3-linear':LinearDisplayP3ColorSpace
};

const Luts = new Map([
	["neutral-2", null],
	["neutral-4", null],
	["neutral-8", null],
	["png/bleach-bypass", "png/bleach-bypass.png"],
	["png/candle-light", "png/candle-light.png"],
	["png/cool-contrast", "png/cool-contrast.png"],
	["png/warm-contrast", "png/warm-contrast.png"],
	["png/desaturated-fog", "png/desaturated-fog.png"],
	["png/evening", "png/evening.png"],
	["png/fall", "png/fall.png"],
	["png/filmic1", "png/filmic1.png"],
	["png/filmic2", "png/filmic2.png"],
	["png/matrix-green", "png/matrix-green.png"],
	["png/strong-amber", "png/strong-amber.png"],
	["3dl/cinematic", "3dl/presetpro-cinematic.3dl"],
	["cube/cinematic", "cube/presetpro-cinematic.cube"],
	["cube/django-25", "cube/django-25.cube"]
]);



export {
  ProjectionType,
  ViewMode,
  ToneMappingType,
  AnimationType,
  ProxyMappingType,
  NodeMappingType,
  SideMapping,
  WrapMapping,
  StyleMappingType,
  Layers,
  OutputColorSpace,
  Luts
};
