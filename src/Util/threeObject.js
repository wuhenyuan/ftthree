/* eslint-disable no-underscore-dangle */
/* eslint no-param-reassign: "error" */

/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-02-27 17:57:01
 * @LastEditors: xjh
 * @LastEditTime: 2023-03-03 15:44:07
 */

import { MathUtils, DataUtils } from 'three';
import TStore from '../RecoverBIConfig/threeStore';

// 角度转弧度
/**
 * @param deg
 */
export function utilsDegToRad(deg) {
  return MathUtils.degToRad(deg);
}

// 弧度转角度
/**
 * @param rad
 */
export function utilsRadToDeg(rad) {
  return MathUtils.radToDeg(rad);
}

// 材质uv偏移动画
/**
 * @param mtl
 */
export function utilsMaterialMapOffsetAnimation(mtl) {
  if (mtl.onBeforeRenderSign) return;
  mtl.onBeforeRender = () => {
    if (mtl.map) {
      mtl.map.offset.x += mtl._offsetS || 0;
      mtl.map.offset.y += mtl._offsetT || 0;
    }
  };
  mtl.onBeforeRenderSign = true;
}

/**
 * 判断两个float值是否相等，误差在utils_EPS内视为相等
 *
 * @param a - Float
 * @param b - Float
 * @param EPS
 * @returns {boolean} 相等返回true
 */
export function utilsFloatEqual(a, b, EPS = TStore.utils_EPS) {
  return Math.abs(a - b) < EPS;
}

/**
 * 根据路径返回文件类型
 *
 * @param {string} -path - 路径
 * @param path
 * @returns {string} 文件类型
 */
export function utilsGetFileType(path) {
  const fileExtension = path.split('.').pop().toLowerCase();
  return fileExtension;
}

/**
 * 读取帧缓存像素
 *
 * @param {THREE.WebGLRenderer} renderer - 渲染器
 * @param {THREE.RenderTarget} rt - 帧缓存
 * @param {Numbert} x - 开始x坐标
 * @param {Numbert} y - 开始y坐标
 * @param {number} w - 读取宽度
 * @param {number} h - 读取高度
 */
export function utilsReadRenderTargetPixels(renderer, rt, x, y, w, h) {
  const data = new Uint16Array(w * h * 4);
  renderer.readRenderTargetPixels(rt, x, y, w, h, data);

  return [
    DataUtils.fromHalfFloat(data[0]),
    DataUtils.fromHalfFloat(data[1]),
    DataUtils.fromHalfFloat(data[2])
  ];
}
