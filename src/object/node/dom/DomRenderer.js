import { Vector3, Matrix4 } from 'three';
import { ObjectUtils } from '../../../utils';
// import { CSS3DRendererZindex } from '../../../constants';

const _vector = new Vector3();
const _viewMatrix = new Matrix4();
const _viewProjectionMatrix = new Matrix4();

let _widthHalf;
let _heightHalf;

let _result = [];

export default class DomRenderer {
  static _cache = {
    objects: new WeakMap(),
  };

  static doms = [];

  static add(node) {
    ObjectUtils.utilsArrayAddNode(this.doms, node);
  }

  static remove(node) {
    ObjectUtils.utilsArrayRemoveNode(this.doms, node);
  }

  static enabled = true;

  /**
   * @param {THREE.Camera} options.camera-场景相机
   * @param {THREE.Scene} options.scene-场景
   * @param {object} options.size-画布尺寸
   * @param options
   */
  static update(options) {
    this.setSize(options.size.x, options.size.y);
    this.render(options.scene, options.camera);
  }

  static render(scene, camera) {
    // if (camera.parent === null)
    if (!this.enabled) return;
    camera.updateMatrixWorld();

    _viewMatrix.copy(camera.matrixWorldInverse);
    // ProjectScreenMatrix
    _viewProjectionMatrix.multiplyMatrices(camera.projectionMatrix, _viewMatrix);
    _result = [];
    this.renderObject({
      children: this.doms,
      _hasDom: true
    }, scene, camera);
    this.zOrder();
  }

  static setSize(width, height) {
    _widthHalf = width / 2;
    _heightHalf = height / 2;
  }

  static renderObject(object, scene, camera) {
    if (object.isDom && object.element) {
      _result.push(object);

      _vector.setFromMatrixPosition(object.matrixWorld);
      _vector.applyMatrix4(_viewProjectionMatrix);

      // 可见判断
      const visible =
        object.visible === true &&
        _vector.z >= -1 &&
        _vector.z <= 1 &&
        object.layers.test(camera.layers) === true;
      object.element.style.display = visible === true ? '' : 'none';

      if (visible === true) {
        const { element } = object;
        const width = object.clientRect ? object.clientWdith : _widthHalf;
        const height = object.clientRect ? object.clientHeight : _heightHalf;
        // 原点居中偏移
        element.style.transform = `
          translate(-50%,-50%) translate(${(_vector.x + 1) * width + object.offsetScreen.x}px,
          ${(-_vector.y + 1) * height - object.offsetScreen.y}px) 
          `;
        // if (object.clientRect) element.style.transformOrigin = 'left top';
        if (element.style.opacity === '0') element.style.opacity = '1';
      }

      const objectData = {
        distanceToCameraSquared: ObjectUtils.utilsGetDistanceToSquared(camera, object)
      };

      this._cache.objects.set(object, objectData);
    }

    if (
      (object.isModelNode && !object.isIndustrialModelNode) ||
      object.isIconNode ||
      object.isScene ||
      object._hasDom
    ) {
      for (let i = 0, l = object.children.length; i < l; i++) {
        this.renderObject(object.children[i], scene, camera);
      }
    }
  }

  // 根据renderOrder 与 距离设置定位zIndex
  static zOrder() {
    const sorted = _result.sort((a, b) => {
      if (a.renderOrder !== b.renderOrder) {
        return b.renderOrder - a.renderOrder;
      }

      const distanceA = this._cache.objects.get(a).distanceToCameraSquared;
      const distanceB = this._cache.objects.get(b).distanceToCameraSquared;

      return distanceA - distanceB;
    });

    // 保持弹窗在CSS3D的上层
    // const zMax = Number(CSS3DRendererZindex) + sorted.length;
    const zMax = sorted.length;

    for (let i = 0, l = sorted.length; i < l; i++) {
      sorted[i].element.style.zIndex = zMax - i;
    }
  }

  static dispose() {
    this._cache.objects = new WeakMap();
  }
}
