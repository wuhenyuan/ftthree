/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-19 15:54:55
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-19 17:41:06
 * @FilePath: \ftthree\src\utils\objectUtils.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { DataUtils } from 'three';

/**
 * @description object工具
 */
class ObjectUtils {

    /**
     * @description  材质uv偏移动画
     * @param {object} mtl -   -材质
     * @returns 
     */
  static utilsMaterialMapOffsetAnimation(mtl) {
    if (mtl.onBeforeRenderSign) return;
    const material = mtl;
    material.onBeforeRender = () => {
      if (mtl.map) {
        material.map.offset.x += material._offsetS || 0;
        material.map.offset.y += material._offsetT || 0;
      }
    };
    // eslint-disable-next-line no-param-reassign
    material.onBeforeRenderSign = true;
  }

  /**
   * 根据路径返回文件类型
   *
   * @param {string} -path - 路径
   * @param path
   * @returns {string} 文件类型
   */
  static utilsGetFileType(path) {
    const fileExtension = path.split('.').pop().toLowerCase();
    return fileExtension;
  }

  /**
   * 根据条件查找物体父级节点
   *
   * @param obj - THREE.Object3D 从该节点往上找（包括该节点）
   * @param test - Function 测试方法，例如往上级找柜子 function(object){ return object.isCabinet;} 参见下面的testCabinet方法
   * @param topMost - Boolean 是否找最顶层符合条件的父级
   * @returns {*} 返回找到的节点，未找到返回null
   */
  static utilsFindParent(obj, test, topMost) {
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
  static utilsReadRenderTargetPixels(renderer, rt, x, y, w, h) {
    const data = new Uint16Array(w * h * 4);
    renderer.readRenderTargetPixels(rt, x, y, w, h, data);

    return [
      DataUtils.fromHalfFloat(data[0]),
      DataUtils.fromHalfFloat(data[1]),
      DataUtils.fromHalfFloat(data[2])
    ];
  }
}

export default ObjectUtils;
