/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-19 15:54:55
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-19 18:20:56
 * @FilePath: \ftthree\src\utils\objectUtils.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { DataUtils, Matrix3, Vector3 } from 'three';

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
        result = obj2;
        if (!topMost) break;
      }
      obj2 = obj2.parent;
    }

    return result;
  }

  /**
   * 读取帧缓存像素
   *
   * @param {WebGLRenderer} renderer - 渲染器
   * @param {RenderTarget} rt - 帧缓存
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

  /**
   * 颜色ACES色调的转换
   *
   * @param {THREE.Color} color - 源颜色
   * @param {number} exposure - 曝光系数
   */
  static utilsAcesFilmicToneMapping(color, exposure) {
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

  /**
   * 释放网格内存
   *
   * @param {Object3D} obj - 3d对象
   */
  static utilsDisposeMesh(obj) {
    if (obj) {
      for (let i = obj.children.length - 1; i >= 0; i--) {
        this.utilsDisposeMesh(obj.children[i]);
        this.utilsDisposeNode(obj.children[i]);
      }
    }
  }

  static utilsDisposeNode(obj) {
    if (!obj || obj._isDisposed) return;
    obj._isDisposed = true;
    if (obj.geometry && !obj.isSprite) {
      // Sprite共用几何体，在非刷新浏览器情况下需保留Sprite Geometry
      const { geometry } = obj.geometry;
      geometry._isDisposed = true;
      geometry.dispose();

      if (geometry.index !== null) {
        geometry.index.array = null;
      }

      Object.keys(geometry.attributes).forEach(el => {
        delete geometry.attributes[el].array;
      });

      if (!obj.isPolygonMesh) {
        obj.geometry.attributes = null;
        obj.geometry = null;
      }
    }
    if (!obj.isPolygonMesh) {
      if (obj.material) {
        if (!Array.isArray(obj.material)) {
          obj.material._isDisposed = true;

          this.utilsDisposeTexture(obj.material);
          obj.material.userData = {};
          obj.material.dispose();
          obj.material = null;
        } else {
          for (let j = 0; j < obj.material.length; j++) {
            obj.material[j]._isDisposed = true;

            this.utilsDisposeTexture(obj.material[j]);
            obj.material[j].userData = {};
            obj.material[j].dispose();
            obj.material[j] = null;
          }
        }
      }
    }
    if (obj.mixer) this.utilsDisposeAnimation(obj.mixer, obj);
    if (obj.animationMixer) this.utilsDisposeAnimation(obj.animationMixer, obj);

    if (obj.userData) obj.userData = {};

    if (obj.isInstancedMesh) obj.dispose();

    if (obj.__clear) obj.__clear();

    if (obj.parent) obj.parent.remove(obj);

    if (obj._listeners) obj._listeners = {};
  }

  static utilsDisposeTexture(material) {
    Object.keys(material).forEach(el => {
      if (material[el] && material[el].isTexture) {
        if (material[el].source.data && material[el].source.data.close) {
          material[el].source.data.close();
        }
        material[el].dispose();
        material[el]._isDisposed = true;
      }
    });
  }

  static utilsDisposeAnimation(mixer, obj) {
    mixer.stopAllAction();
    mixer.uncacheRoot(mixer.getRoot());
    if (obj.clock) obj.clock.stop();
  }

  /**
   * 数组添加元素
   *
   * @param {Array} arr - 目标数组
   * @param {any} node - 目标元素
   */
  static utilsArrayAddNode(arr, node) {
    if (!arr || !Array.isArray(arr)) return;
    const i = arr.indexOf(node);
    if (i === -1) {
      arr.push(node);
    }
  }

  /**
   * 数组删除元素
   *
   * @param {Array} arr - 目标数组
   * @param {any} node - 目标元素
   */
  static utilsArrayRemoveNode(arr, node) {
    if (!arr || !Array.isArray(arr)) return;
    const i = arr.indexOf(node);
    if (i > -1) {
      arr.splice(i, 1);
    }
  }

  /**
   * 遍历材质节点
   *
   * @param {Array|object} material - 材质对象
   * @param {Function} callback - 回调事件
   */
  static utilsTraverseMaterial(material, callback) {
    if (!callback || !material) return false;
    if (Array.isArray(material)) {
      material.forEach((mat, i) => {
        callback(mat, i);
      });
    } else {
      callback(material);
    }
    return true;
  }
}

export default ObjectUtils;
