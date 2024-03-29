import { BufferGeometry, Mesh, Raycaster } from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { ObjectUtils } from '../utils';
import ComputeZOrder from '../object/node/icon/ComputeZOrder';

/**
 * 射线管理
 */
export default class RaycasterManager {
  constructor(app) {
    this.app = app;
    this.initializeMeshBVH();
    this.mainRaycaster = new Raycaster();
    this._useBvh = true;

    // 计算图标z排序
    this.app.camera.bindChangeEvent(() => {
      ComputeZOrder.update({ camera: this.app.activeCamera });
    });
  }

  /**
   * 设置/获取是否使用层次包围盒树加速检测
   *
   * @param {boolean} value - 是否使用层次包围盒树, 默认启用
   * */
  set useBvh(value) {
    this._useBvh = !!value;
  }

  get useBvh() {
    return this._useBvh;
  }

  get scene() {
    return this.app.scene;
  }

  get camera() {
    return this.app.activeCamera;
  }

  // 通过摄像机和鼠标位置更新射线
  setFromCamera(pointer) {
    this.mainRaycaster.setFromCamera(pointer, this.camera);
  }

  initializeMeshBVH() {
    this._computeBoundsTree = computeBoundsTree;
    this._disposeBoundsTree = disposeBoundsTree;
    this._acceleratedRaycast = acceleratedRaycast;
    this.setupThreeMeshBVH();
  }

  setupThreeMeshBVH() {
    if (!this._computeBoundsTree || !this._disposeBoundsTree || !this._acceleratedRaycast) return;
    BufferGeometry.prototype.computeBoundsTree = this._computeBoundsTree;
    BufferGeometry.prototype.disposeBoundsTree = this._disposeBoundsTree;
    Mesh.prototype.raycast = this._acceleratedRaycast;
  }

  /**
   * 射线求交对象
   *
   * @param {Object3D|Array<object3d>} target - 检测的目标对象，不传使用scene进行检测
   * @param {PointerEvent} event - 事件对象
   */
  intersectObjects(target = this.scene, event) {
    let results;
    let objects;
    this.setFromCamera(this.app.input.pointers.world);
    if (!Array.isArray(target)) objects = [target];
    else objects = target;
    if (this.useBvh) {
      results = this.intersectObjectsByBvh(objects);
    } else {
      results = this.mainRaycaster.intersectObjects(objects, true);
    }
    return this.handleRayResults(results, event);
  }

  handleRayResults(results, event) {
    let _results = [];
    if (results && results.length) {
      _results = results.map(el => this.generateRayResult(el, event));
    }

    this.mergeIntersectDom(results, event);

    return _results;
  }

  generateRayResult(result, event) {
    let position;
    let normal;
    let object;
    let id;
    let topObject;
    let distance;
    if (result) {
      position = result?.point.toArray() || [];
      normal = result?.face?.normal.toArray() || [];
      object = this.app.getObjectByNode(result.object) || null;
      id = object ? object.id : null;
      topObject = object ? ObjectUtils.utilsFindParent(object, obj => !obj.parent) : null;
      distance = result.distance;
    }

    return {
      position,
      normal,
      id,
      object,
      distance,
      latlon: [],
      clientX: event.clientX,
      clientY: event.clientY,
      topObject
    };
  }

  /**
   * @param objects - 射线检测对象
   * @param isWorker - 是否使用worker computeBoundTree
   * */
  intersectObjectsByBvh(objects, isWorker) {
    if (!objects || !objects.length) return [];
    objects.forEach(el => {
      this.computeBoundsTree(el, this.mainRaycaster, isWorker);
    });
    // 求出最接近的三角面，可加速获取结果，根据射线leftToRight可排除另一半子叶
    this.mainRaycaster.firstHitOnly = true;
    const inters = this.mainRaycaster.intersectObjects(objects, true);
    return inters;
  }

  computeFromWorker() {
    // if (geometry.running) return;
    // const worker = new GenerateMeshBVHWorker();
    // geometry.running = true;
    // worker.generate(geometry, { onProgress: true }).then((bvh) => {
    //   geometry.boundsTree = bvh;
    //   delete geometry.running;
    // });
  }

  computeBoundsTree(target, _raycast, isWorker) {
    target.traverse(o => {
      if (
        o.isMesh &&
        !o.geometry.boundsTree &&
        !o.ignoreRaycast &&
        !o.ignoreBVH &&
        _raycast.layers.test(o.layers) &&
        o.geometry.attributes.position.count
      ) {
        if (!isWorker) o.geometry.computeBoundsTree();
        else this.computeFromWorker(o.geometry);
      }
    });
  }

  /**
   * 合并dom相交部分
   *
   * @param {object} results - 三角面检测结果
   * @param {object} event - 事件对象
   */
  mergeIntersectDom() {
    // let result;
    // ComputeZOrder.icons.sort((a, b) => a._zOrder - b._zOrder);  // 先排序
    // ComputeZOrder.icons.some((el) => {
    //   const dom = el.css3d.element.querySelector('.icon-background');
    //   const boundingClientRect = dom.getBoundingClientRect();
    //   _v3.setFromMatrixPosition(el.css3d.matrixWorld);
    //   _v3.applyMatrix4(utils_multiplies(this.editor.camera.matrixWorldInverse, this.editor.camera.projectionMatrix));
    //   if (_v3.x < -1 || _v3.x > 1 || _v3.y < -1 || _v3.y > 1) return;
    //   if (
    //     event.clientX >= boundingClientRect.left &&
    //     event.clientX <= boundingClientRect.left + boundingClientRect.width
    //   ) {
    //     if (
    //       event.clientY >= boundingClientRect.top &&
    //       event.clientY <= boundingClientRect.top + boundingClientRect.height
    //     ) {
    //       result = {
    //         distance: 0,
    //         face: {},
    //         faceIndex: 0,
    //         object: el,
    //         point: el.position.clone(),
    //         uv: {}
    //       };
    //       return true;
    //     }
    //   }
    // });

    // return result;
  }

  dispose() {
    this.app.scene.traverse(o => {
      if (o.isMesh) {
        if (o.geometry.boundsTree) o.geometry.disposeBoundsTree();
      }
    });
  }
}
