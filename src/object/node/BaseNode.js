import { Object3D, Material, Mesh, Vector3, Scene, Matrix4, Group } from 'three';
import { OBB } from 'three/examples/jsm/math/OBB';
import { computeBoundsTree } from 'three-mesh-bvh';
// eslint-disable-next-line import/no-cycle
import NodeMixin from './NodeMixin';
import { BaseUtils, ObjectUtils } from '../../utils';
import { _onAfterRenderEvent, _onBeforeRenderEvent } from '../../events';

export const AllMaps = [
  `clearcoatMap`,
  `clearcoatNormalMap`,
  `clearcoatRoughnessMap`,
  `anisotropyMap`,
  `iridescenceThicknessMap`,
  `specularIntensityMap`,
  `emissiveMap`,
  `lightMap`,
  `map`,
  `metalnessMap`,
  `normalMap`,
  `iridescenceMap`,
  `sheenRoughnessMap`,
  `specularColorMap`,
  `displacementMap`,
  `roughnessMap`,
  `alphaMap`,
  `aoMap`,
  `displacementMap`,
  `sheenColorMap`,
  `thicknessMap `,
  `transmissionMap`,
  `bumpMap`
];

/**
 * object3d检查是否已经创建代理对象方法
 */
Object3D.prototype._hasProxy = function () {
  return this.userData?.__pId !== undefined;
};

/**
 * 射线求交默认等级
 */
Object3D.prototype.rayLevel = 0;

/**
 * 获取o3d原始缩放
 */
Object3D.prototype._getOriginalScale = function () {
  if (!this.userData.originalScale) this.userData.originalScale = this.scale.toArray();
  return this.userData.originalScale;
};

/**
 * 获取o3d原始旋转
 */
Object3D.prototype._getOriginalRotation = function () {
  if (!this.userData.originalRotation) this.userData.originalRotation = this.rotation.toArray();
  return this.userData.originalRotation;
};

/**
 * 获取o3d原始坐标
 */
Object3D.prototype._getOriginalPosition = function () {
  if (!this.userData.originalPosition) this.userData.originalPosition = this.position.toArray();
  return this.userData.originalPosition;
};

/**
 * 查询o3d是否存在事件
 *
 * @param event
 */
Object3D.prototype._hasEvent = function (event) {
  if (this._listeners === undefined) return false;
  if (this._listeners[event.type]) return true;
  return false;
};

/**
 * 创建obb
 */
Object3D.prototype._createOBB = function () {
  if (!this.userData.obb) {
    const obb = new OBB();
    ObjectUtils.utilsSetBoxLocal(this);
    const size = this.boxLocal.getSize(new Vector3());
    obb.halfSize.copy(size).multiplyScalar(0.5);
    this.userData.obb = obb;
  }
};

/**
 * 物体间碰撞检测
 *
 * @param obj
 */
Object3D.prototype._intersectObject = function (obj) {
  if (!obj || this.ignoreOBB || obj.ignoreOBB) return false;
  this._createOBB();
  obj._createOBB();
  const obb1 = this.userData.obb.clone();
  const obb2 = obj.userData.obb.clone();
  obb1.applyMatrix4(this.proxyGroup ? this.proxyGroup.matrixWorld : this.matrixWorld);
  obb2.applyMatrix4(obj.proxyGroup ? obj.proxyGroup.matrixWorld : obj.matrixWorld);
  if (obb1.intersectsOBB(obb2) === true) {
    return true;
  }
  return false;
};

Object3D.prototype.computeBoundsTree = function () {
  computeBoundsTree();
};

/**
 * 保证节点名称、材质名称唯一性
 *
 * @param obj
 */
Object3D.prototype._createUniqueName = function () {
  if (this.userData._sanitizedName) return;
  // 解决不同层相同名称情况
  this.userData._sanitizedName = [];
  let nodes = {};
  let mtls = {};

  let nodeIndex = 0;
  this.traverse(el => {
    if (typeof el.name !== 'string') el.name += '';
    if (!nodes[el.name]) {
      nodes[el.name] = [];
    }

    // 父子级名称相同
    if (el.name === '' && el.parent && el.name === el.parent.name) {
      el.name = `node._._${nodeIndex++}`;
    }

    // 兄弟级名称相同
    if (
      el.name === '' &&
      el.parent &&
      el.parent.children.filter(el2 => el2.name === '').length > 1
    ) {
      el.name = `node._._${nodeIndex++}`;
    }

    ObjectUtils.utilsArrayAddNode(nodes[el.name], el);
    if (el.isMesh && !Array.isArray(el.material)) {
      if (typeof el.material.name !== 'string') el.material.name += '';
      if (!el.material.name) el.material.name = 'TEMP';
      if (!mtls[el.material.name]) {
        mtls[el.material.name] = {};
      }
      if (!mtls[el.material.name][el.material.id]) mtls[el.material.name][el.material.id] = [];
      ObjectUtils.utilsArrayAddNode(mtls[el.material.name][el.material.id], el);
    }
  });

  const t = new TextEncoder();

  // 节点
  Object.keys(nodes).forEach(el => {
    if (nodes[el].length > 1) {
      const flag = nodes[el].every(el2 => el2.parent === nodes[el][0].parent);
      for (let i = 0; i < nodes[el].length; i++) {
        if (nodes[el][i] !== this) {
          const pName = nodes[el][i].parent.name || 'TEMP';
          const uint8 = t.encode(pName);
          if (flag) {
            // 同一层名称一致情况
            nodes[el][i].name = `${nodes[el][i].name}_$|$_${i}${uint8.join('')}`;
          } else {
            nodes[el][i].name = `${nodes[el][i].name}_$|$${uint8.join('')}`;
          }

          this.userData._sanitizedName.push(nodes[el][i].name);
        }
      }
    } else if (nodes[el][0] !== this) this.userData._sanitizedName.push(nodes[el][0].name);
  });

  // 不同材质命名相同情况下(兼容共享材质)
  Object.keys(mtls).forEach(el => {
    if (Object.keys(mtls[el]).length > 1) {
      Object.keys(mtls[el]).forEach(el2 => {
        const nodes2 = mtls[el][el2];
        let names = ``;
        for (let i = 0; i < nodes2.length; i++) {
          names += nodes2[i].name;
        }
        const uint8 = t.encode(names);
        if (nodes2.length > 3)
          // eslint-disable-next-line no-eval
          nodes2[0].material.name = `${nodes2[0].material.name}_$|$${eval(uint8.join('+'))}`;
        else nodes2[0].material.name = `${nodes2[0].material.name}_$|$${uint8.join('')}`;
      });

      // const id = mtls[el][0].id;
      // for (let i = 1; i < mtls[el].length; i++) {
      //   if (mtls[el][i].material.id !== id) {
      //     const nodeName = mtls[el][i].name;
      //     const uint8 = t.encode(nodeName);
      //     mtls[el][i].material.name = mtls[el][i].material.name + `_$|$` + uint8.join('');
      //   }
      // }
    }
  });

  nodes = undefined;
  mtls = undefined;
};

/**
 * 保证节点名称、材质名称唯一性
 *
 * @param obj
 * @param name
 */
Object3D.prototype._hasName = function (name) {
  if (!this.userData._sanitizedName) return false;
  return this.userData._sanitizedName.includes(name);
};

/**
 * 重置对象原点，修改几何体顶点
 *
 * @param point
 * @param rotation
 */
Object3D.prototype._resetOriginal = function (point, rotation) {
  if (this.userData.sginResetOriginal || this.children[0]?.userData?.sginResetOriginal) {
    return this;
  }
  this.updateMatrixWorld(true);
  let m4;
  this.traverse(el => {
    if (el.geometry) {
      if (!el.geometry.sginResetOriginal) {
        m4 = el.matrixWorld;
        if (rotation) {
          m4 = ObjectUtils.utilsMultiplies(m4, new Matrix4().makeRotationFromEuler(rotation));
        }
        el.geometry.applyMatrix4(m4);

        el.geometry.translate(-point.x, -point.y, -point.z);

        el.geometry.applyMatrix4(el.matrixWorld.clone().invert());
        el.geometry.computeBoundingBox();
        el.geometry.computeBoundingSphere();

        el.geometry.sginResetOriginal = true;
        el.boxLocal = null;
      } else if (el.geometry.boundingBox) {
        el.boxLocal.copy(el.geometry.boundingBox);
      }
    }

    if (!el.geometry) {
      el.boxLocal = null;
    }
  });
  return this;
};

/**
 * 是否跳过矩阵更新 大量静态物体可以设置为true来提升性能,
 * 注意：如果设置为true，则需要手动更新矩阵
 */
Object3D.prototype._skipUpdateMatrixWorld = false;

/**
 * 是否跳过遍历
 * 如果为true在视锥体裁剪、阴影渲染时会被跳过
 */
Object3D.prototype._skipTraverse = false;

/**
 * 是否跳过隐藏检测
 * 如果为true在视锥体裁剪、阴影渲染时会被跳过
 */
Object3D.prototype._updateMatrixSkipVisibleCheck = false;

/**
 * 材质获取源材质方法(用于参照)
 *
 * @param target
 */
Material.prototype._getOriginal = function () {
  if (!this._original && !this.isMeshReflectorMaterial) this._original = this.clone();
  // if (target && (this.isMeshReflectorMaterial)) return target._default._getOriginal();  // 默认材质为standrd
  return this._original;
};

/**
 * 材质获取属性设置的有效值
 *
 * @param property
 * @param value
 */
Material.prototype._getPropertyValidValue = function (property, value) {
  return BaseUtils.isValid(value) ? value : this._getOriginal()[property];
};

/**
 * 存储uv变换信息
 *
 * @param property
 * @param value
 */
Material.prototype._saveMapTransformUvData = function (property, value) {
  const _original = this._getOriginal();
  if (!_original.uvs) _original.uvs = {};
  if (!_original.water2Uvs) _original.water2Uvs = {};
  // 区分水材质和标准材质的uv变换信息
  if (this.isMeshWaterMaterial) {
    _original.water2Uvs[property] = value;
  } else {
    _original.uvs[property] = value;
  }
};

/**
 * 材质注册插件
 *
 * @param property
 * @param value
 * @param name
 */
Material.prototype.getPlugin = function (name) {
  if (!this._pluginManager) return null;
  for (let i = 0; i < this._pluginManager._plugins.length; ++i) {
    if (this._pluginManager._plugins[i].name === name) {
      return this._pluginManager._plugins[i];
    }
  }
  return null;
};

/**
 * 材质查询是否使用map
 */
Material.prototype._hasMap = function () {
  if (!this.map) return false;
  return true;
};

/**
 * 材质查询是否使用aomap
 */
Material.prototype._hasAoMap = function () {
  if (!this.aoMap) return false;
  return true;
};

/**
//  * Material onAfterRender事件 避免无法使用多个事件
//  */
// Material.prototype.onBeforeRender2 = function (...args) {
//   this.dispatchEvent({..._onBeforeRenderEvent, ...args});
// };

/**
 * mesh 存储默认材质
 */
Mesh.prototype._getDefaultMaterial = function () {
  if (!this._default) this._default = this.material;
};

/**
 * Object3D onAfterRender事件 避免无法使用多个事件
 *
 * @param {...any} args
 */
Scene.prototype.onAfterRender = function (...args) {
  this.dispatchEvent({ ..._onAfterRenderEvent, ...args });
};

/**
 * Object3D onAfterRender事件 避免无法使用多个事件
 *
 * @param {...any} args
 */
Scene.prototype.onBeforeRender = function (...args) {
  this.dispatchEvent({ ..._onBeforeRenderEvent, ...args });
};

/**
 * 节点基类
 */
class BaseNode extends NodeMixin(Object3D) {
  static type = 'Base';

  static isReady = true;

  constructor(...args) {
    super(...args);
    // this.isBaseNode = true;
    this.isNode = true;
    this.tempData = null; // 临时数据

    this._isReady = this.constructor.isReady;
  }

  /**
   * 对象是否准备就绪
   */
  isReady() {
    try {
      return this._isReadyInternal();
    } catch {
      return false;
    }
  }

  _isReadyInternal() {
    return this._isReady;
  }

  copy(source, recursive) {
    super.copy(source, recursive);

    this._isReady = source._isReady;
  }
}

export default BaseNode;
