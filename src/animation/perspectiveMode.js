/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-05 11:56:20
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-02-15 17:21:21
 * @FilePath: \ftthree\src\Postprocessing\perspectiveMode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Group } from 'three';
import { _perspectiveModeEnterEvent, _perspectiveModeExitEvent } from '../events';

class PerspectiveMode {
  /**
   * @description 透视模式，用于模型显现和隐藏的动画效果、包括透明变化、生长变化。
   * @param {Viewer} viewer -  场景对象
   */
  constructor(viewer) {
    const { scene, camera, renderer, canvas } = viewer;
    this.viewer = viewer;
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.canvas = canvas;
    // Object.assign(this, sceneObj);
    this.savedMaterial = {};
    this.option = null;
  }

  /**
   * @description 渐变隐藏显现模型
   * @param {Array} meshs - 模型数组
   * @param {Obect} material - 透视材质
   * @param {Function} callback - 回调函数
   * @param {*} scaleMesh - 比例模型
   * @param {boolean} display - 显示（恢复原有材质）还是隐藏（进入透视模式）
   * @param {number} time1 - 动画压平的时间
   * @param {number} time2 - 模型抬升的时间
   */
  switchMaterial(meshs, material, callback, scaleMesh = null, display, time1, time2) {
    // 克隆所有模型的scale属性作为定值 不然会被一直动态改变
    const cloneScaleList = meshs.map(mesh => {
      return mesh.scale.clone();
    });
    const updateScale = obj => {
      const lens = meshs.length;
      for (let i = 0; i < lens; i += 1) {
        const curmodel = meshs[i];
        const curCloneScale = cloneScaleList[i];
        curmodel.scale.set(curCloneScale.x, obj.x * curCloneScale.y, curCloneScale.z);
      }
      // if (scaleMesh && !display) {
      //   scaleMesh.scale.set(curCloneScale.x, obj.x * curCloneScale.y, curCloneScale.z);
      // }
    };
    // if (this.option === null) {
    //   // this.renderer.localClippingEnabled = true;
    //   this.option = {
    //     meshs,
    //     material
    //   };
    // }

    const that = this;

    // 切换材质
    const changeGroups = list => {
      const changedObjects = [];
      const lens = list.length;
      for (let i = 0; i < lens; i += 1) {
        const model = list[i];
        model.traverse(child => {
          // 海洋材质直接跳过不做处理
          if (child.isMesh && !child.isWater) {
            const curMesh = child;
            if (!display) {
              if (!that.savedMaterial[curMesh.uuid])
                that.savedMaterial[curMesh.uuid] = curMesh.material;
              curMesh.material = material;
              changedObjects.push(curMesh);
            } else if (that.savedMaterial[curMesh.uuid]) {
              curMesh.material = that.savedMaterial[curMesh.uuid];
              delete that.savedMaterial[curMesh.uuid];
              changedObjects.push(curMesh);
            }
            curMesh.material.needsUpdate = true;

            // 处理实例化网格的材质
            if (curMesh.instance && curMesh.instance.isInstancedMesh) {
              const instancedMesh = curMesh.instance;
              const instancedKey = `instanced_${instancedMesh.uuid}`;
              if (!display) {
                if (!that.savedMaterial[instancedKey])
                  that.savedMaterial[instancedKey] = instancedMesh.material;
                instancedMesh.material = material;
                changedObjects.push(instancedMesh);
              } else if (that.savedMaterial[instancedKey]) {
                instancedMesh.material = that.savedMaterial[instancedKey];
                delete that.savedMaterial[instancedKey];
                changedObjects.push(instancedMesh);
              }
              instancedMesh.material.needsUpdate = true;
            }
          }
        });
      }

      // 触发透视模式事件（仅传递本次变更的对象）
      if (!display) {
        that.viewer.events.emit(_perspectiveModeEnterEvent.type, that, {
          objects: changedObjects,
          meshs: list
        });
      } else {
        that.viewer.events.emit(_perspectiveModeExitEvent.type, that, {
          objects: changedObjects,
          meshs: list
        });
      }
    };

    const scaleResize = callback1 => {
      if (callback1 && typeof callback1 === 'function') {
        callback();
        // if (!display1) this.option = null; // 如果恢复则置空参数
        // if (display) that.savedMaterial = {}; // 关闭透视模式后清空暂存的材质
      }
    };
    // 向下压缩模型后切换材质，再向上展开模型
    this.viewer
      .createTween({ x: 1 }, { x: 0 }, time1)
      .onUpdate(obj => {
        updateScale(obj);
      })
      .onComplete(() => {
        // 切换材质
        changeGroups(meshs);
        this.viewer
          .createTween({ x: 0 }, { x: 1 }, time2)
          .onUpdate(obj => {
            updateScale(obj);
          })
          .onComplete(() => {
            scaleResize(callback);
          })
          .start();
      })
      .start();
  }

  /**
   * @description 释放材质以及几何信息
   * @param {Array} models -  模型数组
   */
  destroy(models) {
    models.forEach(model => {
      const object = model;
      this.scene.remove(model);
      if (object.geometry) object.geometry.dispose();
      if (object.material) object.material.dispose();
      if (object.material?.map) object.material.map.dispose();

      if (object instanceof Group) {
        object.traverse(mesh => {
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) mesh.material.dispose();
          if (mesh.material?.map) mesh.material.map.dispose();
        });
      }
    });
  }
}

export default PerspectiveMode;
