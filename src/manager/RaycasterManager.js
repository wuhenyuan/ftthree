/* eslint-disable prefer-const */
/* eslint-disable jsdoc/require-description */
import {
  BufferGeometry,
  Mesh,
  Raycaster,
  Vector3,
  SkinnedMesh,
  Matrix4,
  Ray,
  Quaternion,
  Vector4
} from 'three';
import {
  computeBoundsTree,
  disposeBoundsTree,
  acceleratedRaycast
  // MeshBVHHelper
} from 'three-mesh-bvh';
import { BaseUtils, ObjectUtils } from '../utils';
import ComputeZOrder from '../object/node/icon/ComputeZOrder';
import { NodeMappingType } from '../enum';
import Hit from '../utils/Hit';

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

    // 高斯射线检测
    this.toLocal = new Matrix4();
    this.fromLocal = new Matrix4();
    this.sceneTransform = new Matrix4();
    this.localRay = new Ray();
    this.tempPoint = new Vector3();
  }

  /**
   * @description 添加射线检测过程中排除的物体
   *
   * @param {string|Array<proxyObject|nodeObject>} ex - 排除的物体类型 string=>对象类型
   */
  addExclude(ex) {
    if (ex.isProxy) ObjectUtils.utilsArrayAddNode(this.excludes, ex.node);
    else ObjectUtils.utilsArrayAddNode(this.excludes, ex);
  }

  /**
   * @description 移除射线检测过程中排除的物体
   *
   * @param {string|Array<proxyObject|nodeObject>} exc - 排除的物体类型 string=>对象类型
   */
  removeExclude(exc) {
    if (exc.isProxy) ObjectUtils.utilsArrayRemoveNode(this.excludes, exc.node);
    else ObjectUtils.utilsArrayRemoveNode(this.excludes, exc);
  }

  /**
   * @description 添加射线检测过程中需包含的物体
   *
   * @param {string|Array<proxyObject|nodeObject>} inc - 排除的物体类型 string=>对象类型
   */
  addInclude(inc) {
    if (inc.isProxy) ObjectUtils.utilsArrayAddNode(this.includes, inc.node);
    else ObjectUtils.utilsArrayAddNode(this.includes, inc);
  }

  /**
   * @description 移除射线检测过程中需包含的物体
   * @param inc
   * @param {string|Array<proxyObject|nodeObject>} ex - 排除的物体类型 string=>对象类型
   */
  removeInclude(inc) {
    if (inc.isProxy) ObjectUtils.utilsArrayRemoveNode(this.includes, inc.node);
    else ObjectUtils.utilsArrayRemoveNode(this.includes, inc);
  }

  removeAllExclude() {
    this.excludes.length = 0;
  }

  removeAllInclude() {
    this.includes.length = 0;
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
   * @param  {Raycaster} customRaycaster - 是否使用自定义的射线
   * @param {boolean} intersectBox - 是否进行Box3的检测
   */
  intersectObjects(event, target = this.scene, ignoreDom, customRaycaster, intersectBox = false) {
    let objects;
    const tempRaycaster = this.mainRaycaster;
    if (customRaycaster) {
      this.mainRaycaster = customRaycaster;
    } else {
      this.setFromCamera(this.app.input.pointers.world);
    }

    if (!Array.isArray(target)) objects = [target];
    else objects = target;
    let boxHelperVisible = false;
    if (this.app.helperManager.box && this.app.helperManager.box.node.visible) {
      boxHelperVisible = true;
      this.app.helperManager.box.node.visible = false;
    }

    let validObjects = [];
    // let tilesGroup = [];
    objects.forEach(el => {
      // if (el?.tilesRenderer) {
      // tilesGroup = el;
      // } else {
      if (BaseUtils.isValid(el)) {
        validObjects = validObjects.concat(this.shouldIntersectObjects(el));
      }

      // }
    });
    let results = [];
    if (!ignoreDom && !this.app.ignoreDom) results = this.getIntersectDom(event);

    if (!intersectBox) {
      if (!results.length) {
        if (this.useBvh) {
          results = this.intersectObjectsByBvh(validObjects);
        } else {
          results = this.mainRaycaster.intersectObjects(validObjects, true);
        }
      }
    } else {
      results = this.intersectBoxs(validObjects);
    }

    if (boxHelperVisible) {
      this.app.helperManager.box.node.visible = boxHelperVisible;
    }

    if (customRaycaster) {
      this.mainRaycaster = tempRaycaster;
    }

    // window.emitter.emit('illegalClick', results);
    return this.handleRayResults(event, results);
  }

  intersectBoxs(objects, raycaster = this.mainRaycaster) {
    // const matrix = new Matrix4();
    // const inverseMatrix = new Matrix4();
    // const ray = new Ray();

    const result = {
      distance: Infinity,
      face: {},
      faceIndex: null,
      instanceId: -1,
      object: null,
      point: null
    };

    const nodes = objects;

    // includes.forEach(el => {
    //   if (el.proxyGroup && BaseUtils.isValid(el.proxyGroup.matrix._instanceId)) {
    //     instanceIds.push(el.proxyGroup.matrix._instanceId);
    //     nodes.push(el);
    //   }
    // });

    // objects.forEach(el => {
    //   el.traverse(el2 => {
    //     if (el2.isInstancedMesh) {
    //       const instanceCount = el2.count;
    //       for (let i = 0; i < instanceCount; i++) {
    //         if (!instanceIds.includes(i)) continue;
    //         el2.getMatrixAt(i, matrix);
    //         inverseMatrix.copy(matrix).invert();
    //         ray.copy(this.mainRaycaster.ray).applyMatrix4(inverseMatrix);
    //         // el2.geometry.computeBoundingBox();
    //         const box = el2.geometry.boundingBox;
    //         const hit = ray.intersectBox(box, new Vector3());
    //         if (hit) {
    //           const d = hit.distanceTo(ray.origin);
    //           if (d < result.distance) {
    //             result.distance = d;
    //             result.instanceId = i;
    //             result.object = el2;
    //             result.point = hit.applyMatrix4(matrix);
    //           }
    //         }
    //       }
    //     }
    //   });
    // });

    nodes.forEach(node => {
      // const box = ObjectUtils.utilsGetBox(node.proxyGroup);
      if (!node.proxyGroup) return;
      if (!node.proxyGroup._tempWorldBox) {
        const box = node.proxyGroup.boxLocal.clone().applyMatrix4(node.proxyGroup.matrixWorld);
        node.proxyGroup._tempWorldBox = box;
      }

      const worldBox = node.proxyGroup._tempWorldBox;
      let hit = raycaster.ray.intersectBox(worldBox, new Vector3());
      const rayNegate = raycaster.ray.clone();
      rayNegate.direction.negate();

      if (hit) {
        const hit2 = rayNegate.intersectBox(worldBox, new Vector3());
        if (hit2) {
          if (
            hit2.distanceTo(raycaster.ray.origin) < 0.0005 &&
            hit2.distanceTo(raycaster.ray.origin) <
              hit.distanceTo(raycaster.ray.origin)
          ) {
            hit = hit2;
          }
        }

        const d = hit.distanceTo(raycaster.ray.origin);
        if (d < result.distance) {
          result.distance = d;
          result.point = hit;
          if (result.instanceId === -1) result.instanceId = 0;
        }
      }
    });

    if (result.instanceId !== -1) {
      return [result];
    }

    return [];
  }

  handleRayResults(event, results) {
    if (!results?.length) {
      this._currResults = [];
      return [];
    }
    let _results = [];
    if (results && results.length) {
      results.sort((a, b) => {
        return b.object.rayLevel - a.object.rayLevel;
      });

      _results = results.filter(el => {
        // instance
        if (el.instanceId !== undefined && el.object?.parent && el.object?.parent.instanceMatrix) {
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
                this.includes.includes(el.object) ||
                !this.includes.length
            )
          ) {
            el.instanceMesh = el.object;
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
        (el.isMesh /** || el.isLine */ || el.isSprite || el.isPoints || el?.tilesRenderer) &&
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

      if (el.instance && el.visible && el.instance.visible) {
        // if ((!this.includes.length || this.includes.includes(el)) && (!this.excludes.length || !this.excludes.includes(el)))
        ObjectUtils.utilsArrayAddNode(objects, el.instance);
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

    // 兼容高斯类型
    if (result && result.splatIndex) {
      position = [result?.origin.x, result?.origin.y, result?.origin.z];
      normal = [result?.normal.x, result?.normal.y, result?.normal.z];
      latlon = this.app.mapCoordControls.mercatorTolonlat(
        result?.origin.x,
        result?.origin.y,
        result?.origin.z
      ) || {
        lon: 0,
        lat: 0,
        alt: 0
      };
      object = this.app.getObjectByNode(result.object);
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
      distance = result?.distance;
      normalWorld = [result?.normal.x, result?.normal.y, result?.normal.z];
      id = object ? object.id : null;
    } else if (result) {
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
      helper,
      instanceId: result.instanceId,
      instanceMesh: result.instanceMesh
    };
  }

  /**
   * @param objects - 射线检测对象
   * @param isWorker - 是否使用worker computeBoundTree
   * */
  intersectObjectsByBvh(objects, isWorker) {
    if (!objects || !objects.length) return [];

    const splats = [];

    // eslint-disable-next-line no-param-reassign
    objects = objects.filter(el => {
      if (el.splatTree) {
        splats.push(el);
        return false;
        // eslint-disable-next-line no-else-return
      } else {
        this.computeBoundsTree(el, this.mainRaycaster, isWorker);
        return true;
      }
    });

    // 设置射线检测为只获取第一个命中的对象
    this.mainRaycaster.firstHitOnly = true;

    const inters = this.mainRaycaster.intersectObjects(objects, true);

    // 当前场景中只能添加一个splats，当前插件的集成方式也只能添加一个
    const intersSplats = splats.length > 0 ? this.intersectSplatMesh(splats[0]) : [];

    const combinedResults = [...inters, ...intersSplats].sort((a, b) => a.distance - b.distance);

    return combinedResults;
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

    ComputeZOrder.icons.forEach(el => {
      if (!el.css3d) return;
      const dom = el.css3d.element.querySelector('.icon-background');
      if (!dom) return;
      const boundingClientRect = dom.getBoundingClientRect();
      _v3.setFromMatrixPosition(el.css3d.matrixWorld);
      const dotV = _v3.clone().sub(this.app.camera.object.position).normalize().dot(cameraDir);
      if (dotV < -0.5) return;
      _v3.applyMatrix4(
        ObjectUtils.utilsMultiplies(
          this.app.activeCamera.matrixWorldInverse,
          this.app.activeCamera.projectionMatrix
        )
      );
      if (_v3.x < -1 || _v3.x > 1 || _v3.y < -1 || _v3.y > 1) return;
      if (
        (boundingClientRect.left < 0 && Math.abs(boundingClientRect.left) > this.app.size[0]) ||
        (boundingClientRect.top < 0 && Math.abs(boundingClientRect.top) > this.app.size[1])
      )
        return;

      const centerX = boundingClientRect.left + boundingClientRect.width / 2;
      const centerY = boundingClientRect.top + boundingClientRect.height / 2;
      const distanceToMouse = Math.sqrt(
        // eslint-disable-next-line no-restricted-properties
        Math.pow(event.clientX - centerX, 2) + Math.pow(event.clientY - centerY, 2)
      );

      if (
        event.clientX >= boundingClientRect.left &&
        event.clientX <= boundingClientRect.left + boundingClientRect.width &&
        event.clientY >= boundingClientRect.top &&
        event.clientY <= boundingClientRect.top + boundingClientRect.height
      ) {
        results.push({
          distance: el.position.distanceTo(this.app.activeCamera.position),
          face: {},
          faceIndex: 0,
          object: el,
          point: el.position.clone(),
          uv: {},
          distanceToMouse
        });
      }
    });

    // 找到距离鼠标最近的图片
    if (results.length > 0) {
      results.sort((a, b) => a.distanceToMouse - b.distanceToMouse);
      // const closest = results[0];
      // console.log('Closest icon:', closest);
    }

    return results;
  }

  intersectSplatMesh(splatMesh, outHits = []) {
    const splatTree = splatMesh.getSplatTree();

    if (!splatTree) return;

    // 循环处理每个子树
    for (let s = 0; s < splatTree.subTrees.length; s++) {
      const subTree = splatTree.subTrees[s];

      // 从局部到世界的矩阵
      this.fromLocal.copy(splatMesh.matrixWorld);
      if (splatMesh.dynamicMode) {
        splatMesh.getSceneTransform(s, this.sceneTransform);
        this.fromLocal.multiply(this.sceneTransform);
      }
      this.toLocal.copy(this.fromLocal).invert();

      // 射线转换到局部空间
      this.localRay.origin.copy(this.mainRaycaster.ray.origin).applyMatrix4(this.toLocal);
      this.localRay.direction
        .copy(this.mainRaycaster.ray.origin)
        .add(this.mainRaycaster.ray.direction);
      this.localRay.direction.applyMatrix4(this.toLocal).sub(this.localRay.origin).normalize();

      const outHitsForSubTree = [];

      // 如果子树有根节点，开始射线检测
      if (subTree.rootNode) {
        this.castRayAtSplatTreeNode(this.localRay, splatTree, subTree.rootNode, outHitsForSubTree);
      }

      // 处理结果：将所有命中的点转换回世界空间
      outHitsForSubTree.forEach(hit => {
        if (!hit.object) {
          // eslint-disable-next-line no-param-reassign
          hit.object = splatMesh;
        }

        hit.origin.applyMatrix4(this.fromLocal);
        hit.normal.applyMatrix4(this.fromLocal).normalize();
        // eslint-disable-next-line no-param-reassign
        hit.distance = this.tempPoint.copy(hit.origin).sub(this.mainRaycaster.ray.origin).length();
        // eslint-disable-next-line no-param-reassign
        hit.object.rayLevel = 0; // 添加 rayLevel 属性

        outHits.push(hit);
      });
    }

    // eslint-disable-next-line consistent-return
    return outHits;
  }

  castRayAtSplatTreeNode(ray, splatTree, node, outHits = []) {
    const tempColor = new Vector4();
    const tempCenter = new Vector3();
    const tempScale = new Vector3();
    const tempRotation = new Quaternion();
    const tempHit = new Hit();
    const scaleEpsilon = 0.0000001;

    const origin = new Vector3(0, 0, 0);
    const uniformScaleMatrix = new Matrix4();
    const scaleMatrix = new Matrix4();
    const rotationMatrix = new Matrix4();
    const toSphereSpace = new Matrix4();
    const fromSphereSpace = new Matrix4();
    const tempRay = new Ray();

    // intersectSplastBox为在源码中插入的自定义方法
    if (!ray.intersectSplastBox(node.boundingBox)) {
      return;
    }

    if (node.data && node.data.indexes && node.data.indexes.length > 0) {
      for (let i = 0; i < node.data.indexes.length; i++) {
        const splatGlobalIndex = node.data.indexes[i];
        const splatSceneIndex = splatTree.splatMesh.getSceneIndexForSplat(splatGlobalIndex);
        const splatScene = splatTree.splatMesh.getScene(splatSceneIndex);
        if (!splatScene.visible) continue;

        splatTree.splatMesh.getSplatColor(splatGlobalIndex, tempColor);
        splatTree.splatMesh.getSplatCenter(splatGlobalIndex, tempCenter);
        splatTree.splatMesh.getSplatScaleAndRotation(splatGlobalIndex, tempScale, tempRotation);

        if (
          tempScale.x <= scaleEpsilon ||
          tempScale.y <= scaleEpsilon
          // 后续如果要用到这种渲染方式，需要在这里加上
          // ||
          // (splatTree.splatMesh.splatRenderMode === SplatRenderMode.ThreeD &&
          //   tempScale.z <= scaleEpsilon)
        ) {
          continue;
        }

        if (!this.raycastAgainstTrueSplatEllipsoid) {
          let radius = tempScale.x + tempScale.y;
          const componentCount = 2;
          // if (splatTree.splatMesh.splatRenderMode === SplatRenderMode.ThreeD) {
          //   radius += tempScale.z;
          //   componentCount = 3;
          // }
          radius /= componentCount;
          // 插入源码自定义方法intersectSplatSphere
          if (ray.intersectSplatSphere(tempCenter, radius, tempHit)) {
            const hitClone = tempHit.clone();
            hitClone.splatIndex = splatGlobalIndex;
            outHits.push(hitClone);
          }
        } else {
          scaleMatrix.makeScale(tempScale.x, tempScale.y, tempScale.z);
          rotationMatrix.makeRotationFromQuaternion(tempRotation);
          const uniformScale = Math.log10(tempColor.w) * 2.0;
          uniformScaleMatrix.makeScale(uniformScale, uniformScale, uniformScale);
          fromSphereSpace.copy(uniformScaleMatrix).multiply(rotationMatrix).multiply(scaleMatrix);
          toSphereSpace.copy(fromSphereSpace).invert();
          tempRay.origin.copy(ray.origin).sub(tempCenter).applyMatrix4(toSphereSpace);
          tempRay.direction.copy(ray.origin).add(ray.direction).sub(tempCenter);
          tempRay.direction.applyMatrix4(toSphereSpace).sub(tempRay.origin).normalize();
          if (tempRay.intersectSphere(origin, 1.0, tempHit)) {
            const hitClone = tempHit.clone();
            hitClone.splatIndex = splatGlobalIndex;
            hitClone.origin.applyMatrix4(fromSphereSpace).add(tempCenter);
            outHits.push(hitClone);
          }
        }
      }
    }

    if (node.children && node.children.length > 0) {
      // eslint-disable-next-line no-restricted-syntax
      for (let child of node.children) {
        this.castRayAtSplatTreeNode(ray, splatTree, child, outHits);
      }
    }

    // eslint-disable-next-line consistent-return
    return outHits;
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
