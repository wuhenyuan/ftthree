/* eslint-disable jsdoc/require-description */
import { BufferGeometry, Mesh, Raycaster, Vector3, SkinnedMesh } from 'three';
import { computeBoundsTree, disposeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { ObjectUtils } from '../utils';
import ComputeZOrder from '../object/node/icon/ComputeZOrder';
import { NodeMappingType } from '../enum';

const _v3 = new Vector3();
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

    // 射线检测过程中剔除掉的物体类型, 提升检测效率
    Object.defineProperty(this, 'excludes', {
      value: []
    });

    // 射线检测过程中包含物体类型, 提升检测效率
    Object.defineProperty(this, 'includes', {
      value: []
    });

    this.swapNodeMappingType = ObjectUtils.utilsKeyValueSwap(NodeMappingType); // key value对调

    this._currResults = [];
  }

  /**
   * @description 添加射线检测过程中排除的物体
   *
   * @param {string|Array<proxyObject|nodeObject>} ex - 排除的物体类型
   */
  addExclude(ex) {
    if (ex.isProxy) ObjectUtils.utilsArrayAddNode(this.excludes, ex.node);
    else ObjectUtils.utilsArrayAddNode(this.excludes, ex);
  }

  /**
   * @description 移除射线检测过程中排除的物体
   *
   * @param {string|Array<proxyObject|nodeObject>} exc - 排除的物体类型
   */
  removeExclude(exc) {
    if (exc.isProxy) ObjectUtils.utilsArrayRemoveNode(this.excludes, exc.node);
    else ObjectUtils.utilsArrayRemoveNode(this.excludes, exc);
  }

  /**
   * @description 添加射线检测过程中需包含的物体
   *
   * @param {string|Array<proxyObject|nodeObject>} inc - 排除的物体类型
   */
  addInclude(inc) {
    if (inc.isProxy) ObjectUtils.utilsArrayAddNode(this.includes, inc.node);
    else ObjectUtils.utilsArrayAddNode(this.includes, inc);
  }

  /**
   * @description 移除射线检测过程中需包含的物体
   * @param inc
   * @param {string|Array<proxyObject|nodeObject>} ex - 排除的物体类型
   */
  removeInclude(inc) {
    if (inc.isProxy) ObjectUtils.utilsArrayRemoveNode(this.includes, inc.node);
    else ObjectUtils.utilsArrayRemoveNode(this.includes, inc);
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
    SkinnedMesh.prototype.raycast = this._acceleratedRaycast;
  }

  /**
   * 射线求交对象
   *
   * @param {PointerEvent} event - 事件对象
   * @param {Object3D|Array<object3d>} target - 检测的目标对象，不传使用scene进行检测
   * @param  {boolean} ignoreDom - 是否忽略dom的检测
   *
   */
  intersectObjects(event, target = this.scene, ignoreDom) {
    let objects;
    this.setFromCamera(this.app.input.pointers.world);
    if (!Array.isArray(target)) objects = [target];
    else objects = target;
    let boxHelperVisible = false;
    if (this.app.helperManager.box && this.app.helperManager.box.node.visible) {
      boxHelperVisible = true;
      this.app.helperManager.box.node.visible = false;
    }

    let validObjects = [];
    objects.forEach(el => {
      validObjects = validObjects.concat(this.shouldIntersectObjects(el));
    });
    let results = [];
    if (!ignoreDom && !this.app.ignoreDom) results = this.getIntersectDom(event);
    if (!results.length) {
      if (this.useBvh) {
        results = this.intersectObjectsByBvh(validObjects);
      } else {
        results = this.mainRaycaster.intersectObjects(validObjects, true);
      }
    }

    if (boxHelperVisible) {
      this.app.helperManager.box.node.visible = boxHelperVisible;
    }

    return this.handleRayResults(event, results);
  }

  handleRayResults(event, results) {
    if (!results?.length) {
      this._currResults = [];
      return [];
    };
    let _results = [];
    if (results && results.length) {
      results.sort((a, b) => {
        return b.object.rayLevel - a.object.rayLevel;
      });

      _results = results.filter(el => {
        // instance
        if (el.instanceId !== undefined && el.object.parent && el.object.parent.instanceMatrix) {
          const object = el.object.parent.instanceMatrix[el.instanceId].proxyGroup;
          if (
            !ObjectUtils.utilsFindParent(
              object,
              o =>
                this.excludes.includes(this.swapNodeMappingType[o.constructor.type]) ||
                this.excludes.includes(o)
            ) &&
            ObjectUtils.utilsFindParent(
              object,
              o =>
                this.includes.includes(this.swapNodeMappingType[o.constructor.type]) ||
                this.includes.includes(o) ||
                !this.includes.length
            )
          ) {
            el.object = object;
            return true;
          }
          return false;
        }
        return true;
      });
      _results = _results.map(el => this.generateRayResult(el, event));
    }

    this._currResults = _results;

    return _results;
  }

  // 获取有效相交
  shouldIntersectObjects(target) {
    const objects = [];
    target.traverse(el => {
      if (
        (el.isMesh /** || el.isLine */ || el.isSprite || el.isPoints) &&
        // includes
        ObjectUtils.utilsFindParent(
          el,
          o =>
            this.includes.includes(this.swapNodeMappingType[o.constructor.type]) ||
            this.includes.includes(o) ||
            !this.includes.length
        ) &&
        // excludes
        !ObjectUtils.utilsFindParent(el, o => o.ignoreRaycast) &&
        !ObjectUtils.utilsFindParent(el, o => o.visible === false) &&
        !ObjectUtils.utilsFindParent(
          el,
          o =>
            this.excludes.includes(this.swapNodeMappingType[o.constructor.type]) ||
            this.excludes.includes(o)
        ) // 射线检测过程中需剔除掉的物体
      ) {
        objects.push(el);
      }
    });

    return objects;
  }

  generateRayResult(result, event) {
    let position;
    let normal;
    let object;
    let id;
    let topObject;
    let distance;
    let latlon = {};
    let normalWorld = [];
    const helper = {};
    if (result) {
      position = result?.point.toArray() || [];
      normal = result?.face?.normal?.toArray() || [];
      latlon = this.app.mapCoordControls.mercatorTolonlat(result?.point) || {
        lon: 0,
        lat: 0,
        alt: 0
      };
      object = this.app.getObjectByNode(result.object) || null;
      id = object ? object.id : null;
      topObject = object
        ? ObjectUtils.utilsFindParent(object, o => {
            return (
              !o.parent ||
              (o.parent.isGroup &&
                ((this._currResults.length && this._currResults[0].topObject !== o) ||
                  !this._currResults.length))
            );
          })
        : null;
      distance = result.distance;
      if (result?.face?.normal) {
        normalWorld = result.face.normal
          .clone()
          .applyMatrix4(result.object.matrixWorld)
          .sub(new Vector3().applyMatrix4(result.object.matrixWorld))
          .normalize()
          .toArray();
      }

      if (object && object.isHelper && result.object) {
        helper.name = result.object.name;
        helper.pointIndex = result.object._pointIndex;
      }
    }

    return {
      position,
      normal,
      normalWorld,
      id,
      object,
      distance,
      latlon,
      clientX: event.clientX,
      clientY: event.clientY,
      topObject,
      helper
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

  /**
   * @description 根据类型获取对象
   * @param {string|Array<string>} type - 对象类型或者对象类型组
   * @returns {Array}
   */
  intersectObjectsByType() {}

  computeFromWorker() {
    // if (geometry.running) return;
    // const worker = new GenerateMeshBVHWorker();
    // geometry.running = true;
    // worker.generate(geometry, { onProgress: true }).then(bvh => {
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
   * 获取dom的相交信息
   *
   * @param {object} event - 事件对象
   */
  getIntersectDom(event) {
    const results = [];
    ComputeZOrder.icons.sort((a, b) => a._zOrder - b._zOrder); // 先排序
    const cameraDir = this.app.camera.object.getWorldDirection(_v3).clone();
    // eslint-disable-next-line consistent-return
    ComputeZOrder.icons.some(el => {
      const dom = el.css3d.element.querySelector('.icon-background');
      const boundingClientRect = dom.getBoundingClientRect();
      _v3.setFromMatrixPosition(el.css3d.matrixWorld);
      const dotV = _v3.clone().sub(this.app.camera.object.position).normalize().dot(cameraDir);
      if (dotV < -0.5) return false;
      _v3.applyMatrix4(
        ObjectUtils.utilsMultiplies(
          this.app.activeCamera.matrixWorldInverse,
          this.app.activeCamera.projectionMatrix
        )
      );
      if (_v3.x < -1 || _v3.x > 1 || _v3.y < -1 || _v3.y > 1) return false;
      if ((boundingClientRect.left < 0 && Math.abs(boundingClientRect.left ) > this.app.size[0]) || (boundingClientRect.top < 0 && Math.abs(boundingClientRect.top ) > this.app.size[1])) return false;
      if (
        event.clientX >= boundingClientRect.left &&
        event.clientX <= boundingClientRect.left + boundingClientRect.width
      ) {
        if (
          event.clientY >= boundingClientRect.top &&
          event.clientY <= boundingClientRect.top + boundingClientRect.height
        ) {
          results.push({
            distance: el.position.distanceTo(this.app.activeCamera.position),
            face: {},
            faceIndex: 0,
            object: el,
            point: el.position.clone(),
            uv: {}
          });
          return true;
        }
      }
    });

    return results;
  }

  dispose() {
    this._currResults = null;
    this.app.scene.traverse(o => {
      if (o.isMesh) {
        if (o.geometry.boundsTree) o.geometry.disposeBoundsTree();
      }
    });
  }
}
