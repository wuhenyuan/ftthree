/* eslint-disable no-underscore-dangle */
/* eslint no-param-reassign: "error" */

/*
 * @Description:
 * @Autor: xjh
 * @Date: 2023-02-27 17:57:01
 * @LastEditors: xjh
 * @LastEditTime: 2023-03-03 15:44:07
 */

import { MathUtils, DataUtils, Matrix3, Vector3 } from 'three';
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

/**
 * 颜色ACES色调的转换
 *
 * @param {THREE.Color} color - 源颜色
 * @param {number} exposure - 曝光系数
 */
export function utilsAcesFilmicToneMapping(color, exposure) {
  const inputMat = new Matrix3().set(
    0.59719,
    0.35458,
    0.04823,
    0.076,
    0.90834,
    0.01566,
    0.0284,
    0.13383,
    0.83777
  );

  const outputMat = new Matrix3().set(
    1.60475,
    -0.53108,
    -0.07367,
    -0.10208,
    1.10813,
    -0.00605,
    -0.00327,
    -0.07276,
    1.07602
  );

  color.multiplyScalar(exposure / 0.6);
  const v = new Vector3();
  v.set(color.r, color.g, color.b);
  v.applyMatrix3(inputMat);

  const a = v.clone().multiply(v.clone().addScalar(0.0245786)).subScalar(0.000090537);
  const b = v
    .clone()
    .multiply(v.clone().multiplyScalar(0.983729).addScalar(0.432951))
    .addScalar(0.238081);

  v.copy(a.divide(b));
  v.applyMatrix3(outputMat);

  v.clampScalar(0, 1);

  color.setRGB(...v);
  // return new Color().setRGB(...v);
}  


// const utilsExcludeTest = function () {
  // return false;
// };
// /**
//  * 根据条件获取物体列表
//  * @param root THREE.Object3D 根节点，从该节点(startChildren为false的时候包括自己)往下找
//  * @param test Function 测试方法，例如往下找板件 function(object){ return object.isBoard;} 参见下面的testBoard方法
//  * @param deep 节点通过测试是否继续查找子节点
//  * @param excludeTest Function 排除方法 返回true的节点将不会继续往下查找
//  * @param ignoreVisible 是否忽略物体的visible属性（即不管是否可见都查找它）
//  * @param startChildren 是否从children开始找（即不包括自己）
//  * @returns {Array} 返回所有找到的物体节点列表
//  */
// export function utilsGetObjects(root, test, deep, excludeTest, ignoreVisible) {
//   if (!root) return [];
//   const excludeTest2 = typeof excludeTest === 'function' ? excludeTest : utilsExcludeTest;
//   const list = [];
//   let obj;
//   const stack = [root];
//   let passTest = false;

//   while (stack.length) {
//     obj = stack.shift();
//     if (!obj) {
//       continue;
//     }
//     if (!ignoreVisible) {
//       if (!obj.visible) continue;
//     }
//     passTest = test(obj);
//     if (passTest) list.push(obj);
//     if (!passTest || deep) {
//       for (let i = 0; i < obj.children.length; i++) {
//         if (!excludeTest2(obj.children[i])) {
//           stack.push(obj.children[i]);
//         }
//       }
//     }
//   }

//   return list;
// }

/**
 * 根据条件查找物体父级节点
 *
 * @param obj - THREE.Object3D 从该节点往上找（包括该节点）
 * @param test - Function 测试方法，例如往上级找柜子 function(object){ return object.isCabinet;} 参见下面的testCabinet方法
 * @param topMost - Boolean 是否找最顶层符合条件的父级
 * @returns {*} 返回找到的节点，未找到返回null
 */
export function utilsFindParent(obj, test, topMost) {
  let result = null;

  let obj2 = obj;

  while (obj2) {
    if (test(obj2)) {
      result = obj;
      if (!topMost) break;
    }
    obj2 = obj2.parent;
  }

  return result;
}