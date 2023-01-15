/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-05 11:56:20
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-01-15 12:28:17
 * @FilePath: \ftthree\src\Postprocessing\perspectiveMode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Group } from 'three';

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
   * @param {*} hidemesh - 隐藏的模型
   * @param {Obect} material - 材质哈希表
   * @param {Function} callback - 回调函数
   * @param {*} scaleMesh - 比例模型
   * @param {boolean} display - 显示（恢复原有材质）还是隐藏（进入透视模式）
   * @param {number} time1 - 动画压平的时间
   * @param {number} time2 - 模型抬升的时间
   */
  switchMaterial(meshs, hidemesh, material, callback, scaleMesh = null, display, time1, time2) {
    const updateScale = obj => {
      meshs.forEach(model => {
        const curmodel = model;
        curmodel.scale.set(curmodel.scale.x, obj.x * curmodel.scale.x, curmodel.scale.x);
      });
      if (scaleMesh && !display) {
        scaleMesh.scale.set(scaleMesh.scale.x, obj.x * scaleMesh.scale.x, scaleMesh.scale.x);
      }
    };
    if (this.option === null) {
      this.renderer.localClippingEnabled = true;
      this.option = {
        meshs,
        hidemesh,
        material
      };
    }

    const that = this;

    const changeMaterial = (mesh, curmaterial, show) => {
      const curMesh = mesh;
      if (!show) {
        const meshmaterial = material[mesh.name] ? material[mesh.name] : curmaterial;
        that.savedMaterial[mesh.uuid] = mesh.material.clone();
        curMesh.material = meshmaterial;
        curMesh.material.needsUpdate = true;
        // curMesh.renderOrder = 20;
      } else {
        curMesh.material = this.savedMaterial[mesh.uuid];
        curMesh.material.needsUpdate = true;
      }
    };

    this.viewer.createTween({
      startObject: { x: 1 },
      endObject: { x: 0 },
      update(obj) {
        updateScale(obj);
      },
      duration: time1,
      done() {
        meshs.forEach(model => {
          const curmodel = model;
          curmodel.visible = true;
          const curmaterial = material[model.name] ? material[model.name] : material.default;

          if (model instanceof Group) {
            if (hidemesh.indexOf(model.name) !== -1) {
              // curmodel.renderOrder = 20;
              curmodel.visible = !!display;
            }
            model.traverse(mesh => {
              if (mesh.isMesh) {
                const curMesh = mesh;
                changeMaterial(curMesh, curmaterial, display);
                if (hidemesh.indexOf(curMesh.name) !== -1) {
                  curMesh.visible = !!display;
                }
              }
            });
          } else if (model.isMesh) {
            changeMaterial(model, curmaterial, display);
            if (hidemesh.indexOf(model.name) !== -1) {
              curmodel.visible = !!display;
            }
          }
        });
      }
    });
    this.viewer.createTween({
      startObject: { x: 0 },
      endObject: { x: 1 },
      update(obj) {
        updateScale(obj);
      },
      duration: time2,
      done() {
        if (callback && typeof callback === 'function') {
          callback();
          if (!display) this.option = null; // 如果恢复则置空参数
        }
      }
    });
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
