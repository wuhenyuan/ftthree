/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-19 15:54:55
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-19 18:20:56
 * @FilePath: \ftthree\src\utils\objectUtils.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {
  DataUtils,
  Matrix3,
  Matrix4,
  Vector3,
  Quaternion,
  Euler,
  Material,
  Vector2,
  Raycaster
} from 'three';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial';
import { Line2 } from 'three/examples/jsm/lines/Line2';
// eslint-disable-next-line import/extensions
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { EPS, DirectY } from '../constants';
import Box3Mixin from '../object/box/Box3Mixin';
import BaseUtils from './BaseUtils';
import { _onBeforeRenderEvent } from '../events';

const _v3 = new Vector3();

let _canvas;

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

    this.utilsMaterialOnBeforeRender2(material, () => {
      if (material.map) {
        material.map.offset.x += material._offsetS || 0;
        material.map.offset.y += material._offsetT || 0;
      }
    });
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
   * @param test - Function 测试方法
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
   * 根据条件查找物体所有父级节点
   *
   * @param {object} obj - THREE.Object3D 从该节点往上找（包括该节点）
   * @param {Function} test - Function 测试方法
   * @param {Array} result -  - 存储载体，可以不传
   * @returns {Array} 返回找到的节点，未找到返回[]
   */
  static utilsFindParents(obj, test, result) {
    const _result = result || [];

    let obj2 = obj;

    while (obj2) {
      if (test(obj2)) {
        _result.push(obj2);
      }
      obj2 = obj2.parent;
    }

    return _result;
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

    if (obj.dispose) {
      try {
        obj.dispose();
      } catch (e) {
        console.warn('obj.dispose error', e);
      }
    }

    if (obj.disposeBVH) {
      try {
        obj.disposeBVH();
      } catch (e) {
        console.warn('obj.disposeBVH error', e);
      }
    }

    if (obj.geometry && !obj.isSprite) {
      // Sprite共用几何体，在非刷新浏览器情况下需保留Sprite Geometry
      const { geometry } = obj;
      geometry._isDisposed = true;
      geometry.dispose();

      if (geometry.disposeBoundsTree) {
        try {
          geometry.disposeBoundsTree();
        } catch (e) {
          console.warn('geometry.disposeBoundsTree error', e);
        }
      }

      if (geometry.index !== null) {
        geometry.index.array = null;
      }

      try {
        Object.keys(geometry.attributes).forEach(el => {
          if (geometry.attributes[el].data) geometry.attributes[el].data = undefined;
          else geometry.attributes[el].array = undefined;
        });

        if (!obj.isPolygonMesh && !obj.isInstancedMesh2) {
          obj.geometry = null;
        }
      } catch (e) {
        // 赋值失败，说明可能没有setter或是只读
      }
    }
    if (!obj.isPolygonMesh) {
      if (obj.material) {
        if (!Array.isArray(obj.material)) {
          obj.material._isDisposed = true;

          this.utilsDisposeTexture(obj.material);
          obj.material.userData = {};
          obj.material._isDisposed = true;
          if (obj.material._pluginManager) {
            obj.material._pluginManager.dispose();
          }
          obj.material.dispose();
          obj.material = null;
        } else {
          for (let j = 0; j < obj.material.length; j++) {
            obj.material[j]._isDisposed = true;

            this.utilsDisposeTexture(obj.material[j]);
            obj.material[j].userData = {};
            obj.material[j]._isDisposed = true;
            if (obj.material[j]._pluginManager) {
              obj.material[j]._pluginManager.dispose();
            }
            obj.material[j].dispose();
            obj.material[j] = null;
          }
        }
      }
    }
    if (obj.mixer) this.utilsDisposeAnimation(obj.mixer, obj);
    if (obj.animationMixer) this.utilsDisposeAnimation(obj.animationMixer, obj);

    if (obj.userData) obj.userData = {};

    if (obj.__clear) obj.__clear();

    if (obj.parent) obj.parent.remove(obj);

    if (obj._listeners) obj._listeners = {};

    if (obj.isLight) {
      if (obj.shadow) {
        if (obj.shadow.map) {
          obj.shadow.map.dispose();
          obj.shadow.map = null;
        }
      }
    }

    obj._model = null;
    obj.proxyGroup = null;
    obj.groupParent = null;
    if (obj.instance) {
      this.utilsDisposeMesh(obj.instance);
      obj.instance = null;
    }
    obj.raycasterManager = null;
    obj.boxLocal = null;
    obj.__groupLocalMatrix = null;
    obj.objData = null;
  }

  static utilsDisposeTexture(material) {
    Object.keys(material).forEach(el => {
      if (material[el] && material[el].isTexture) {
        if (material[el].source.data) {
          if (material[el].source.data.close) material[el].source.data.close();
          material[el].source.data = null;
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

  static utilsIncludeTest() {
    return true;
  }

  static utilsExcludeTest() {
    return false;
  }

  /**
   * 设置物体包围盒boxLocal
   *
   * @param object - 要计算包围盒的物体
   * @param excludeTest - 计算包围盒时要排除的物体测试方法，若没有可以不传
   * @param includeTest - 计算包围盒时要指定物体测试方法，若没有可以不传
   * @param box3 - 要赋值的box3，可以不传
   * @param force - 是否强制更新
   */
  static utilsSetBoxLocal(object, excludeTest, includeTest, force) {
    if (object.isIconNode || object.isWater) return;
    if (force) {
      object.traverse(obj => {
        if (obj.boxLocal) obj.boxLocal = null;
      });
    }
    // if(object.isGuassianNode){
    //   if (!obj.boxLocal || obj.boxLocal.isEmpty()) {
    //     const box = this.utilsGetBoxLocalEX(obj, null, null, excludeTest, includeTest);
    //     obj.boxLocal = box;
    //   }
    // }

    // 先计算mesh包围盒避免递推时多次重复计算
    const objs = this.utilsGetObjects(object, o => o.geometry);
    objs.forEach(obj => {
      const box = this.utilsGetBoxLocalEX(obj, null, null, excludeTest, includeTest);
      obj.boxLocal = box;
    });

    object.traverse(obj => {
      if (obj.userData.boxLocal) {
        obj.boxLocal = new Box3Mixin(
          new Vector3().fromArray(obj.userData.boxLocal[0]),
          new Vector3().fromArray(obj.userData.boxLocal[1])
        );
      }
      if (!obj.boxLocal || obj.boxLocal.isEmpty()) {
        const box = this.utilsGetBoxLocalEX(obj, null, null, excludeTest, includeTest);
        obj.boxLocal = box;
      }
    });
  }

  /**
   * 获取物体坐标系下的包围盒，拓展版
   *
   * @param object - 要计算包围盒的物体
   * @param withScale - 是否保留缩放
   * @param withRotation - 是否保留旋转
   * @param excludeTest - 计算包围盒时要排除的物体测试方法，若没有可以不传
   * @param includeTest - 计算包围盒时要指定物体测试方法，若没有可以不传
   * @param box3 - 要赋值的box3，可以不传
   */
  static utilsGetBoxLocalEX(object, withScale, withRotation, excludeTest, includeTest, box3) {
    const _box3 = box3 || new Box3Mixin();

    return _box3.setFromObjectLocal(object, withScale, withRotation, excludeTest, includeTest);

    // return new Box3Mixin(new Vector3(0, 0, 0), new Vector3(1, 1, 1));
  }

  /**
   * 获取世界坐标系下的包围盒
   *
   * @param object - 要计算包围盒的物体
   * @param excludeTest - 计算包围盒时要排除的物体测试方法，若没有可以不传
   * @param box3 - 要赋值的box3，可以不传
   * @param isDownwardCompatibility - 是否兼容内部的变换
   * @param ignoreVisible - 是否忽略物体的visible属性（即不管是否可见都计算包围盒）
   */
  static utilsGetBox(
    object,
    excludeTest = this.utilsExcludeTest,
    box3,
    isDownwardCompatibility,
    ignoreVisible
  ) {
    const _box3 = box3 || new Box3Mixin();
    if (object.isDxfModelNode) {
      return object.boxLocal.clone().applyMatrix4(object.matrixWorld);
    }
    // 是否兼容内部的变换
    if (isDownwardCompatibility) {
      object.traverse(obj => {
        if (excludeTest(obj)) return;
        if (
          (obj.geometry ||
            obj.isIconNode ||
            obj.isProxyGroup ||
            obj.isVolumeLightNode ||
            obj.isVideoCamera) &&
          (obj.visible || ignoreVisible) &&
          !obj.isWater &&
          !obj.isInstancedMesh &&
          !obj.isBoxHelper
        ) {
          if (!obj.boxLocal || obj.boxLocal.isEmpty()) this.utilsSetBoxLocal(obj);
          const { matrixWorld } = obj;
          const b3 = obj.boxLocal.clone().applyMatrix4(matrixWorld);
          if (obj.isSprite && !obj.material.sizeAttenuation) b3.expandByScalar(20);
          // if (obj.isVolumeLightNode) b3.expandByScalar(obj.distance);
          _box3.union(b3);
        }
      });
      return _box3;
    }
    return _box3.setFromObjectEX(object, excludeTest);
  }

  /**
   * 获取世界坐标系下的包围盒，拓展版
   *
   * @param object - 要计算包围盒的物体
   * @param withPosition - 是否保留平移
   * @param withRotation - 是否保留旋转
   * @param withScale - 是否保留缩放
   */
  static utilsGetBoxEX(object, withPosition = true, withRotation = true, withScale = true) {
    this.utilsSetBoxLocal(object);

    let position = new Vector3();
    let quaternion = new Quaternion();
    let scale = new Vector3(1, 1, 1);
    object.matrixWorld.decompose(position, quaternion, scale);
    if (!withPosition) {
      position = new Vector3();
    }

    if (!withRotation) {
      quaternion = new Quaternion();
    }

    if (!withScale) {
      scale = new Vector3(1, 1, 1);
    }

    return object.boxLocal.clone().applyMatrix4(new Matrix4().compose(position, quaternion, scale));
  }

  /**
   * 获取对象的聚焦信息
   *
   * @param {Object3d} object - 3d对象
   * @param {Camera} camera - 相机对象
   * @param {Vector3|Array} direction - 聚集物体的朝向
   * @param {number} expand - 拓宽大小
   * @param {number} customCenter - 是否使用自定义的中心点
   * @param excludeTest - 计算包围盒时要排除的物体测试方法，若没有可以不传
   */
  static utilsGetFocusDataByObject(
    object,
    camera,
    direction = new Vector3(1, 1, 1),
    expand = 1,
    customCenter,
    excludeTest = this.utilsExcludeTest
  ) {
    object.updateMatrixWorld(true);
    let box = this.utilsGetBox(object, o => o.isContentText || excludeTest(o), undefined, true);

    if (object.isGroupNode) {
      const tempBox = object.boxLocal.clone();
      object.generateMultipleSelectBoxLocal(object.__children, tempBox);
      box = tempBox;
    }

    if (object.isIconNode) {
      // dom图标拓宽100
      box.expandByScalar(100);
    }

    if (box.isEmpty()) {
      box.min.set(-1, -1, -1);
      box.min.set(1, 1, 1);
    }

    const size = new Vector3();
    const center = new Vector3();
    box.getSize(size);
    if (customCenter) {
      center.copy(customCenter);
    } else {
      box.getCenter(center);
    }

    const _direction = new Vector3();
    if (Array.isArray(direction)) _direction.set(...direction);
    else if (direction.isVector3) _direction.copy(direction);
    _direction.normalize();

    const fov = Number((camera.fov || 180) * 0.45);

    const maxSize = Math.max(size.x, size.y, size.z) * expand;

    const length = maxSize / 2 / Math.tan((fov * Math.PI) / 180);

    const position = center.clone().add(_direction.multiplyScalar(size.z / 2 + length * 1.5));

    return {
      center,
      position
    };
  }

  /**
   * 显示图层切换
   *
   * @param {Object3D} target-目标3d对象
   * @param {number|undefined} layer-图层, - undefined => 恢复原始图层
   * @param target
   * @param layer
   */
  static utilsLayerSwitching(target, layer) {
    target.traverse(function (obj) {
      if (layer === undefined) {
        if (obj.layers._originMask !== undefined) {
          obj.layers.mask = obj.layers._originMask;
          obj.layers._originMask = undefined;
        }
      } else {
        if (obj.layers._originMask === undefined) {
          obj.layers._originMask = obj.layers.mask;
        }
        obj.layers.set(layer);
      }
    });
  }

  /**
   * 根据object3d获取其代理对象
   *
   * @param {Array<object3d>|Object3d} objs-3d对象
   * @param objs
   */
  static utilsGetObject3dByProxy(objs) {
    if (Array.isArray(objs)) return objs.map(obj => obj.node);
    return objs.node;
  }

  /**
   * 设置object3d到指定图层
   *
   * @param {Object3d} object-3d对象
   * @param {number} layer-指定图层
   * @param object
   * @param layer
   */
  static utilsSetLayers(object, layer) {
    if (!object.isObject3D) return;
    object.traverse(el => el.layers.set(layer));
  }

  /**
   * 判断json数据
   *
   * @param {object|Array} data -需遍历的数据
   * @param {Function} callback - 回调参数
   * @param {boolean} signParent - 是否给每条数据标志parent属性
   * @param {boolean} attr - 遍历的属性 默认children
   */
  static utilsTraverseData(data, callback, signParent, attr = 'children') {
    let stack = Array.isArray(data) ? data.slice(0) : [data];
    let obj;
    while (stack.length) {
      obj = stack.pop();
      if (callback) callback(obj);

      if (obj[attr] && Array.isArray(obj[attr])) {
        if (signParent) {
          // eslint-disable-next-line no-loop-func
          obj[attr].forEach(el => {
            el.parent = obj;
            stack.push(el);
          });
        } else {
          stack = stack.concat(obj[attr]);
        }
      }
    }
  }

  /**
   * 对象key value对调
   *
   * @param {object} obj
   */
  static utilsKeyValueSwap(obj) {
    return Object.keys(obj).reduce((object, key) => {
      object[obj[key]] = key;
      return object;
    }, {});
  }

  /**
   * 获取物体坐标系下的包围盒，精简版
   *
   * @param object - 要计算包围盒的物体
   * @param excludeTest - 计算包围盒时要排除的物体，若没有可以不传
   * @param includeTest - 计算包围盒时要指定的物体，若没有可以不传
   * @param box3 - 要赋值的box3，可以不传
   */
  static utilsGetBoxLocal(object, excludeTest, includeTest, box3) {
    return this.utilsGetBoxLocalEX(object, false, false, excludeTest, includeTest, box3);
  }

  /**
   * 根据条件获取物体列表
   *
   * @param root - THREE.Object3D 根节点，从该节点(startChildren为false的时候包括自己)往下找
   * @param test - Function 测试方法，例如往下找板件 function(object){ return object.isBoard;} 参见下面的testBoard方法
   * @param deep - 节点通过测试是否继续查找子节点
   * @param excludeTest - Function 排除方法 返回true的节点将不会继续往下查找
   * @param ignoreVisible - 是否忽略物体的visible属性（即不管是否可见都查找它）
   * @param startChildren - 是否从children开始找（即不包括自己）
   * @returns {Array} 返回所有找到的物体节点列表
   */
  static utilsGetObjects(root, test, deep, excludeTest = this.utilsExcludeTest, ignoreVisible) {
    if (!root) return [];

    const list = [];
    let obj;
    const stack = [root];
    let passTest = false;

    while (stack.length) {
      obj = stack.shift();
      if (!obj) continue;
      if (!ignoreVisible) {
        if (!obj.visible) continue;
      }
      passTest = test(obj);
      if (passTest) list.push(obj);
      if (!passTest || deep) {
        for (let i = 0; i < obj.children.length; i++) {
          if (!excludeTest(obj.children[i])) {
            stack.push(obj.children[i]);
          }
        }
      }
    }

    return list;
  }

  /**
   * 更新贴图的变换矩阵
   *
   * @param {Texture} map-贴图对象
   * @param map
   */
  static utilsUpdateUvTransform(map) {
    if (map.matrixAutoUpdate === true) {
      map.updateMatrix();
    }
    const me = map.matrix.elements;
    const m4 = new Matrix4();
    m4.set(me[0], me[3], 0, me[6], me[1], me[4], 0, me[7], me[2], me[5], 0, me[8], 0, 0, 0, 1);

    return m4;
  }

  /**
   * hsv转rgb
   *
   * @param {Texture} map-贴图对象
   * @param map
   * @param h
   * @param s
   * @param v
   * @param color
   */
  static utilsHSVtoRGB(h, s, v, color) {
    let r;
    let g;
    let b;
    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    switch (i % 6) {
      case 0:
        r = v;
        g = t;
        b = p;
        break;
      case 1:
        r = q;
        g = v;
        b = p;
        break;
      case 2:
        r = p;
        g = v;
        b = t;
        break;
      case 3:
        r = p;
        g = q;
        b = v;
        break;
      case 4:
        r = t;
        g = p;
        b = v;
        break;
      case 5:
        r = v;
        g = p;
        b = q;
        break;
      default:
        break;
    }
    color.setRGB(r, g, b);
  }

  /**
   * 计算 矩阵1 乘 矩阵2 , 不会改变原矩阵
   *
   * @param matrix1 - 矩阵1
   * @param matrix2 - 矩阵2
   * @param target - 计算结果，可以不传
   */
  static utilsMultiply(matrix1, matrix2, target) {
    const _target = target || new Matrix4();
    _target.multiplyMatrices(matrix2, matrix1);
    return _target;
  }

  /**
   * 计算 矩阵连乘 , 不会改变原矩阵
   * 参数传多个矩阵，会按顺序乘
   */
  static utilsMultiplies() {
    const result = new Matrix4();
    if (arguments[0] && arguments[0].length) {
      const count = arguments[0].length;
      if (count >= 2) {
        this.utilsMultiply(arguments[0][0], arguments[0][1], result);

        for (let i = 2; i < count; i++) result.multiplyMatrices(arguments[0][i], result);
      }
    } else {
      const count = arguments.length;

      if (count >= 2) {
        this.utilsMultiply(arguments[0], arguments[1], result);

        for (let i = 2; i < count; i++) result.multiplyMatrices(arguments[i], result);
      }
    }

    return result;
  }

  /**
   * 路径由世界转到物体坐标系
   *
   * @param {Array} path - 路径
   * @param {Array} position - 坐标
   */
  static utilsPathToLocal(path, position) {
    for (let i = 0; i < path.length; i += 3) {
      path[i] = this.utilsToFixed(path[i] - position[0], 2);
      path[i + 1] = this.utilsToFixed(path[i + 1] - position[1], 2);
      path[i + 2] = this.utilsToFixed(path[i + 2] - position[2], 2);
    }
  }

  /**
   * 路径由物体转到世界坐标系
   *
   * @param {Array} path - 路径
   * @param {Array} position - 坐标
   */
  static utilsPathToWorld(path, position) {
    for (let i = 0; i < path.length; i += 3) {
      path[i] = this.utilsToFixed(path[i] + position[0], 2);
      path[i + 1] = this.utilsToFixed(path[i + 1] + position[1], 2);
      path[i + 2] = this.utilsToFixed(path[i + 2] + position[2], 2);
    }
  }

  /**
   * 世界坐标转换为屏幕坐标
   *
   * @param v - 要转换的世界坐标点
   * @param w - 返回的屏幕坐标点（可以不传）
   * @param camera - 相机
   * @param rect - 画布信息 默认 input.domRect
   * @returns {*|Vector3}
   */
  static utilsWorldToScreenPos(camera, rect, v, w) {
    const world = w || new Vector3();
    camera.updateMatrixWorld(true);
    world.copy(v).project(camera);

    // w.x = rect.left + ((w.x + 1) * rect.width) / 2;
    // w.y = rect.top + ((1 - w.y) * rect.height) / 2;
    world.x = ((world.x + 1) * rect.width) / 2;
    world.y = ((1 - world.y) * rect.height) / 2;
    world.z = 0;
    return world;
  }

  /**
   * 屏幕坐标转世界的坐标
   *
   * @param camera
   * @param rect
   * @param v - 要转换的屏幕坐标点
   * @param w
   */
  static utilsScreenToWorldPos(camera, rect, v, w) {
    const world = w || new Vector3();
    camera.updateMatrixWorld(true);
    // w.x = (2 * (v.x - rect.left)) / rect.width - 1;
    // w.y = (-2 * (v.y - rect.top)) / rect.height + 1;
    world.x = (2 * v.x) / rect.width - 1;
    world.y = (-2 * v.y) / rect.height + 1;
    // w.z = ( camera.near + camera.far ) / ( camera.near - camera.far );
    world.z = 0.1;
    world.unproject(camera);

    return world;
  }

  /**
   * n保留k位小数
   *
   * @param n
   * @param k
   * @returns {number}
   */
  static utilsToFixed(n, k) {
    // eslint-disable-next-line no-restricted-properties
    const m = Math.pow(10, k);
    return Math.round(n * m) / m;
  }

  /**
   * 判断两个float值是否相等，误差在eps内视为相等
   *
   * @param a - Float
   * @param b - Float
   * @param eps
   * @returns {boolean} 相等返回true
   */
  static utilsFloatEqual(a, b, eps = 0.000001) {
    return Math.abs(a - b) < eps;
  }

  /**
   * 判断两个点坐标是否相等
   *
   * @param point1 - THREE.Vector3
   * @param point2 - THREE.Vector3
   * @param eps
   * @returns {*|boolean} 相等返回true
   */
  static utilsPointEqual(point1, point2, eps = 0.000001) {
    if (Array.isArray(point1) && Array.isArray(point2)) {
      return (
        this.utilsFloatEqual(point1[0], point2[0], eps) &&
        this.utilsFloatEqual(point1[1], point2[1], eps) &&
        this.utilsFloatEqual(point1[2], point2[2], eps)
      );
    }
    return (
      this.utilsFloatEqual(point1.x, point2.x, eps) &&
      this.utilsFloatEqual(point1.y, point2.y, eps) &&
      this.utilsFloatEqual(point1.z, point2.z, eps)
    );
  }

  // 获取两物体世界距离的平方
  static utilsGetDistanceToSquared(object1, object2) {
    const _a = new Vector3().setFromMatrixPosition(object1.matrixWorld);
    const _b = new Vector3().setFromMatrixPosition(object2.matrixWorld);

    return _a.distanceToSquared(_b);
  }

  /**
   * 对象的某个点贴合到目标点，默认是底部中心贴合
   *
   * @param {Object3D} object-o3d
   * @param {Vector} target-需贴合的点 - world
   * @param {Vector} point-使用对象物体坐标系下哪个位置去贴合，local - 不传即是底部中心
   * @param object
   * @param point
   * @param orientation
   */
  static utilsObjectFitToPoint(object, point, orientation = 'bottomCenter') {
    const boxLocal =
      // eslint-disable-next-line no-nested-ternary
      object.boxLocal && !object.boxLocal.isEmpty()
        ? object.boxLocal
        : object.children[0] &&
          object.children[0].boxLocal &&
          !object.children[0].boxLocal.isEmpty()
        ? object.children[0].boxLocal
        : this.utilsGetBoxLocal(object);

    const vLocal = this.utilsGetBoxOrigin(boxLocal, orientation);

    let delta;
    if (object.proxyGroup) {
      delta = object.proxyGroup
        .localToWorld(new Vector3().sub(vLocal))
        .sub(object.proxyGroup.position);
    } else {
      delta = object.localToWorld(new Vector3().sub(vLocal)).sub(object.position);
    }

    return point.clone().add(delta);
  }

  /**
   * 获取包围盒的特定类型点
   *
   * @param {Box3} box3 - 包围盒
   * @param {string|Vector3} orientation - 原点类型
   *
   */
  static utilsGetBoxOrigin(box3, orientation) {
    if (!orientation) return false;
    const vLocal = box3.getCenter(_v3);
    if (orientation.isVector3) {
      vLocal.copy(orientation);
    } else if (orientation === 'bottomCenter') {
      vLocal.y = box3.min.y;
    } else if (orientation === 'backCenter') {
      vLocal.z = box3.min.z;
    } else if (orientation === 'topCenter') {
      vLocal.y = box3.max.y;
    } else if (orientation === 'frontCenter') {
      vLocal.z = box3.max.z;
    } else if (orientation === 'leftCenter') {
      vLocal.x = box3.min.x;
    } else if (orientation === 'rightCenter') {
      vLocal.x = box3.max.x;
    }
    return vLocal;
  }

  /**
   * 导出 position rotation scale
   *
   * @param matrix4
   */
  static utilsGetTransformByMatrix4(matrix4) {
    const _position = new Vector3();
    const _quaternion = new Quaternion();
    const _scale = new Vector3();
    const _euler = new Euler();
    matrix4.decompose(_position, _quaternion, _scale);

    _euler.setFromQuaternion(_quaternion);

    return {
      position: _position.toArray(),
      rotation: _euler.toArray(),
      scale: _scale.toArray()
    };
  }

  /**
   * 根据position rotation scale 生成矩阵
   *
   * @param position
   * @param rotation
   * @param scale
   * @param matrix4
   */
  static utilsGetMatrix4ByTransform(position, rotation, scale, matrix4) {
    const _matrix4 = matrix4 || new Matrix4();
    const _position = new Vector3();
    const _quaternion = new Quaternion();
    const _scale = new Vector3();
    const _euler = new Euler();
    if (BaseUtils.isArray(position)) {
      _position.set(...position);
    } else {
      _position.copy(position);
    }
    if (BaseUtils.isArray(scale)) {
      _scale.set(...scale);
    } else {
      _scale.copy(scale);
    }
    if (BaseUtils.isArray(rotation)) {
      _euler.set(...rotation);
    } else {
      _euler.copy(rotation);
    }
    _quaternion.setFromEuler(_euler);
    _matrix4.compose(_position, _quaternion, _scale);

    return _matrix4;
  }

  /**
   * 根据Z轴求XY轴
   *
   * @param axisZ - 方向轴
   * @returns [axisX, axisY]
   */
  static utilsGetAxisXYFromAxisZ(axisZ) {
    const _x = new Vector3();
    const _y = new Vector3();
    const _z = axisZ;
    _z.normalize();

    _x.crossVectors(DirectY, _z);

    if (_x.lengthSq() === 0) {
      if (Math.abs(DirectY.z) === 1) {
        _z.x += EPS;
      } else {
        _z.z += EPS;
      }

      _z.normalize();
      _x.crossVectors(DirectY, _z);
    }

    _x.normalize();
    _y.crossVectors(_z, _x);

    return [_x, _y];
  }

  /**
   * 获取平面上的随机点
   *
   * @param {Array|Vector3} point - 平面的基准点
   * @param {Array|Vector3} planeNormal - 平面法线
   * @param {number} radius - 随机范围半径, 默认1米内
   * @returns {Array|Vector3}
   */
  static utilsGetPlaneRandomPoint(point, planeNormal, radius = 1) {
    let pV3 = point;
    let pNV3 = planeNormal;
    if (Array.isArray(point)) {
      // 数组格式
      pV3 = new Vector3().fromArray(point);
      pNV3 = new Vector3().fromArray(planeNormal);
    }

    const axis = this.utilsGetAxisXYFromAxisZ(pNV3)[0];
    axis.applyAxisAngle(pNV3, Math.PI * 2 * Math.random()); // [0, 360]
    pV3.addScaledVector(axis, radius * Math.random());

    return Array.isArray(point) ? pV3.toArray() : pV3;
  }

  /**
   * 得到物体坐标系下模型变换
   *
   * @param {Object3D} object - 3d对象
   */
  static utilsToLocal(object) {
    const matrix = new Matrix4().compose(object.position, object.quaternion, object.scale);

    new Matrix4().decompose(object.position, object.quaternion, object.scale);
    object.updateMatrixWorld(true);
    object.__matrix = matrix;
  }

  /**
   * 恢复世界坐标系啊的模型变换
   *
   * @param {Object3D} object - 3d对象
   */
  static utilsToWorld(object) {
    if (!object.__matrix) return;
    object.__matrix.decompose(object.position, object.quaternion, object.scale);
    object.updateMatrixWorld(true);
    object.__matrix = undefined;
  }

  /**
   * 将texture转URL
   *
   * @param {Texture} texture - 贴图对象
   * @returns {string}
   */
  // eslint-disable-next-line consistent-return
  static utilsTexture2DataURL(texture) {
    // return ImageUtils.getDataURL(texture.source.data);
    if (texture) return this.getDataURL(texture.source.data);
  }

  static createElementNS(name) {
    return document.createElementNS('http://www.w3.org/1999/xhtml', name);
  }

  static getDataURL(image) {
    if (/^data:/i.test(image.src)) {
      return image.src;
    }

    if (typeof HTMLCanvasElement === 'undefined') {
      return image.src;
    }

    let canvas;

    if (image instanceof HTMLCanvasElement) {
      canvas = image;
    } else {
      if (_canvas === undefined) _canvas = this.createElementNS('canvas');

      _canvas.width = image.width;
      _canvas.height = image.height;

      const context = _canvas.getContext('2d');

      if (image instanceof ImageData) {
        context.putImageData(image, 0, 0);
      } else {
        context.drawImage(image, 0, 0, image.width, image.height);
      }

      canvas = _canvas;
    }
    return canvas.toDataURL('image/png');
  }

  // 获取流动曲线支点
  static utilsGenerateFlowCurvePivot(array) {
    if (array.length <= 3) return array; // 只有单个点不生成支撑点
    const points = array.slice(0);
    const v0 = new Vector3().fromArray(array, 0);
    const v2 = new Vector3().fromArray(array, 3);
    const d = v0.distanceTo(v2);
    const v1 = v0
      .clone()
      .add(v2)
      .multiplyScalar(0.5)
      .setY(d / 1.5 + (v0.y + v2.y) / 2)
      .toArray();

    points.splice(3, 0, ...v1); // 插入支点

    return points;
  }

  /**
   * 计算多边形重心坐标
   *
   * @param points
   */
  static utilsGetPolygonAreaCenter(points) {
    const areaFun = (p0, p1, p2) => {
      const area =
        p0[0] * p1[1] +
          p1[0] * p2[1] +
          p2[0] * p0[1] -
          p1[0] * p0[1] -
          p2[0] * p1[1] -
          p0[0] * p2[1] || 0.0;
      return area / 2;
    };

    let sumX = 0;
    let sumY = 0;
    let sumArea = 0;
    let p1 = points[1];
    let p2;
    let area;
    for (let i = 2; i < points.length; i++) {
      p2 = points[i];
      area = areaFun(points[0], p1, p2);
      // 直线转换成计算平均值
      if (area === 0) {
        area = 1;
      }
      sumArea += area;
      sumX += ((points[0][0] + p1[0] + p2[0]) * area) / 3;
      sumY += ((points[0][1] + p1[1] + p2[1]) * area) / 3;
      p1 = p2;
    }
    const xx = sumX / sumArea;
    const yy = sumY / sumArea;
    return new Vector3(xx, yy, 0);
  }

  /**
   * 绑定全局材质的构建事件
   *
   * @param {Function} listener - 监听事件
   */
  static utilsRegisterMaterialOnBuild(listener) {
    if (!BaseUtils.isFunction(listener)) return;
    if (!Material._signGlobalOnBuilds) {
      Material.prototype.onBuild = function (object, parameters) {
        for (let i = 0, l = Material._listeners.length; i < l; i++) {
          Material._listeners[i](object, parameters);
        }
      };

      Material._signGlobalOnBuilds = true;

      Material._listeners = [];
    }

    this.utilsArrayAddNode(Material._listeners, listener);
  }

  static utilsUnregisterMaterialOnBuild(listener) {
    if (!BaseUtils.isFunction(listener)) return;
    this.utilsArrayRemoveNode(Material._listeners, listener);
  }

  /**
   * 自定义透明物体渲染排序
   *
   * @param a
   * @param b
   */
  // eslint-disable-next-line consistent-return
  static utilsCustomTransparentSort(a, b) {
    if (a.groupOrder !== b.groupOrder) {
      return a.groupOrder - b.groupOrder;
    }
    if (a.renderOrder !== b.renderOrder) {
      return a.renderOrder - b.renderOrder;
    }
    if (
      a.object &&
      b.object &&
      a.object.parent === b.object.parent &&
      a.object.renderOrder2 !== undefined &&
      b.object.renderOrder2 !== undefined
    ) {
      return a.object.renderOrder2 - b.object.renderOrder2;
    }
    if (
      (a.material.depthTest || b.material.depthTest) &&
      a.material.depthTest !== b.material.depthTest
    ) {
      if (a.material.depthTest && !b.material.depthTest) return -1;
      if (!a.material.depthTest && b.material.depthTest) return 1;
    } else if (a.z !== b.z) {
      return b.z - a.z;
    } else {
      return a.id - b.id;
    }
  }

  /**
   * 自定义非透明物体渲染排序
   *
   * @param a
   * @param b
   */
  // eslint-disable-next-line consistent-return
  static utilsCustomOpaqueSort(a, b) {
    if (a.groupOrder !== b.groupOrder) {
      return a.groupOrder - b.groupOrder;
    }
    if (a.renderOrder !== b.renderOrder) {
      return a.renderOrder - b.renderOrder;
    }
    if (
      a.object &&
      b.object &&
      a.object.parent === b.object.parent &&
      a.object.renderOrder2 !== undefined &&
      b.object.renderOrder2 !== undefined
    ) {
      return a.object.renderOrder2 - b.object.renderOrder2;
    }
    if (
      (a.material.depthTest || b.material.depthTest) &&
      a.material.depthTest !== b.material.depthTest
    ) {
      if (a.material.depthTest && !b.material.depthTest) return -1;
      if (!a.material.depthTest && b.material.depthTest) return 1;
    } else if (a.material.id !== b.material.id) {
      return a.material.id - b.material.id;
    } else if (a.z !== b.z) {
      return a.z - b.z;
    } else {
      return a.id - b.id;
    }
  }

  /**
   * 安全获取对象的属性值，不存在返回null或者创建
   *
   * @param object - 对象
   * @param attr - 属性索引，可多级 例如 meta.subtype
   * @param property
   * @param create - 没有属性要创建的属性
   */
  static utilsSafeGetObjectProperty(object, property, create) {
    if (!object) return null;

    let pre;
    let temp = object;
    const propertyLink = property.split('.');

    for (let i = 0, l = propertyLink.length; i < l; i++) {
      if (!propertyLink[i]) continue;
      pre = temp;
      temp = pre[propertyLink[i]];
      if (temp === undefined) {
        if (create === undefined) return null;

        // eslint-disable-next-line no-multi-assign
        temp = pre[propertyLink[i]] = i === l - 1 ? create : {};
      }
    }

    return temp;
  }

  static utilsCreateHash(hashLength = 5) {
    if (!hashLength || typeof Number(hashLength) !== 'number') {
      return null;
    }
    const ar = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '0',
      'a',
      'b',
      'c',
      'd',
      'e',
      'f',
      'g',
      'h',
      'i',
      'j',
      'k',
      'l',
      'm',
      'n',
      'o',
      'p',
      'q',
      'r',
      's',
      't',
      'u',
      'v',
      'w',
      'x',
      'y',
      'z'
    ];
    const hs = [];
    const hl = Number(hashLength);
    const al = ar.length;
    for (let i = 0; i < hl; i++) {
      hs.push(ar[Math.floor(Math.random() * al)]);
    }

    return hs.join('');
  }

  /**
   * 物体方向转换为世界方向
   *
   * @param dir
   * @param object
   */
  static utilsDirLocalToWorld(dir, object) {
    return object
      .localToWorld(dir)
      .sub(object.localToWorld(new Vector3(0, 0, 0)))
      .normalize();
  }

  /**
   * 世界方向转换为物体方向
   *
   * @param dir
   * @param object
   */
  static utilsDirWorldToLocal(dir, object) {
    return object.worldToLocal(dir).sub(object.worldToLocal(_v3)).normalize();
  }

  /**
   * 材质绑定OnBeforeRender2
   *
   * @param material
   * @param callback
   */
  static utilsMaterialOnBeforeRender2(material, callback) {
    if (!material.onBeforeRender2) {
      material.onBeforeRender2 = function (...args) {
        material.dispatchEvent({ ..._onBeforeRenderEvent, ...args });
      };
    }

    material.addEventListener(_onBeforeRenderEvent.type, callback);
  }

  static utilsCreatLine2(color, pixels, renderer) {
    const lineGeometry = new LineSegmentsGeometry();
    lineGeometry.instanceCount = 12;
    const matLine2 = new LineMaterial({
      color: color || 0x000000,
      linewidth: pixels || 2, // in pixels
      // resolution: MStore.overlayResolution,
      dashed: false, // 是否虚线显示
      transparent: true,
      polygonOffset: true,
      // -靠近相机
      polygonOffsetFactor: -0.6
      // worldUnits: true,
      // alphaToCoverage: true,
    });

    const size = renderer.getSize(new Vector2());
    matLine2.uniforms.resolution.value = size;
    const linesMesh = new Line2(lineGeometry, matLine2);
    // linesMesh.updateMatrixWorld(true);
    linesMesh.renderOrder = 3;
    linesMesh.ignoreRaycast = true;

    return linesMesh;
  }

  /**
   * 计算物体数学工具，包括如下：
   * 世界包围盒、世界中心点、6个面方向、6个面射线(中心点发射)
   *
   * @param obj
   * @param useParentDir - 是否使用柜子的方向
   * @param origin - 发射点是否使用origin
   * @param referObj - 参照体，一般用于没有旋转的墙体
   */
  static utilsComputeMathTools(obj, useParentDir, origin, referObj) {
    if (!obj) return;

    obj.updateMatrix();
    obj.updateMatrixWorld();
    if (!origin) {
      obj.boxBounding = this.utilsGetBoxEX(obj);
    }
    obj.center = origin || obj.boxBounding.getCenter();
    let dirObj = null;
    if (useParentDir) dirObj = this.utilsFindParent(obj, o => o.parent && o.parent.isScene);
    if (!dirObj) dirObj = obj;
    if (referObj) dirObj = referObj;

    obj.rayLeft = this.utilsGetRaycaster(dirObj, -1, 0, 0, obj.rayLeft, obj.center);
    obj.rayRight = this.utilsGetRaycaster(dirObj, 1, 0, 0, obj.rayRight, obj.center);
    obj.rayFront = this.utilsGetRaycaster(dirObj, 0, 0, 1, obj.rayFront, obj.center);
    obj.rayBack = this.utilsGetRaycaster(dirObj, 0, 0, -1, obj.rayBack, obj.center);
    obj.rayUp = this.utilsGetRaycaster(dirObj, 0, 1, 0, obj.rayUp, obj.center);
    obj.rayDown = this.utilsGetRaycaster(dirObj, 0, -1, 0, obj.rayDown, obj.center);
  }

  /**
   * 得到物体中心点发射的指定方向的射线
   *
   * @param object
   * @param x
   * @param y
   * @param z
   * @param raycaster
   * @param center
   */
  static utilsGetRaycaster(object, x, y, z, raycaster, center) {
    const _raycaster = raycaster || new Raycaster();
    const _center = center || this.utilsGetBox(object).getCenter();

    const dir = this.utilsDirLocalToWorld(new Vector3(x, y, z), object);
    dir.normalize();
    _raycaster.set(_center, dir);

    return _raycaster;
  }

  /**
   * 根据几何体生成顶点颜色
   *
   * @param geometry
   * @param color
   */
  static utilsGetVertexColor(geometry, color) {
    if (color) {
      const positionAttr = geometry.attributes.position;
      const vertexCount = positionAttr.count;

      const colorArray = new Float32Array(vertexCount * 3);
      for (let i = 0; i < vertexCount; i++) {
        colorArray[i * 3 + 0] = color.r;
        colorArray[i * 3 + 1] = color.g;
        colorArray[i * 3 + 2] = color.b;
      }

      return colorArray;
    }

    return null;
  }

  // /**
  //  * 将object3d导出为gltf格式
  //  *
  //  * @param object object3d
  //  * @param onDone 回调函数，导出完成后调用
  //  */
  static async utilsGLTFExporter(object, onDone) {
    const gltfExporter = new GLTFExporter();
    gltfExporter.parse(
      object,
      function (result) {
        // if (result instanceof ArrayBuffer) {
        //   saveArrayBuffer(result, 'scene.glb');
        // } else {
        //   const output = JSON.stringify(result, null, 2);
        //   console.log(output);
        //   saveString(output, 'scene.gltf');
        // }
        const blob = new Blob([result], { type: 'application/octet-stream' });
        onDone(blob);
      },
      function (error) {
        console.log('An error happened during parsing', error);
      },
      {
        trs: true,
        onlyVisible: true,
        binary: true,
        maxTextureSize: 2048,
        embedImages: true
      }
    );
  }
}

// window.ObjectUtils = ObjectUtils;

export default ObjectUtils;
