/* eslint max-classes-per-file: ["error", 2] */
import { Object3D, Matrix4, Vector3, Vector2 } from 'three';

const vector = new Vector3();
const viewMatrix = new Matrix4();
const viewProjectionMatrix = new Matrix4();
const a = new Vector3();
const b = new Vector3();

let widthHalf;
let heightHalf;

let result = [];

export class RenderDOM {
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

  static cache() {
    return { objects: new WeakMap() };
  }

  static render(scene, camera) {
    // if (camera.parent === null)
    camera.updateMatrixWorld();

    viewMatrix.copy(camera.matrixWorldInverse);
    // ProjectScreenMatrix
    viewProjectionMatrix.multiplyMatrices(camera.projectionMatrix, viewMatrix);
    result = [];
    this.renderObject(scene, scene, camera);
    this.zOrder();
  }

  static setSize(width, height) {
    widthHalf = width / 2;
    heightHalf = height / 2;
  }

  static renderObject(object, scene, camera) {
    const obj = object;
    if (obj.isDom) {
      result.push(obj);

      vector.setFromMatrixPosition(obj.matrixWorld);
      vector.applyMatrix4(viewProjectionMatrix);

      // 可见判断
      const visible =
        obj.visible === true &&
        vector.z >= -1 &&
        vector.z <= 1 &&
        obj.layers.test(camera.layers) === true;
      obj.element.style.display = visible === true ? '' : 'none';

      if (visible === true) {
        const { element } = obj;
        // 原点居中偏移
        element.style.transform = `
        translate(-50%,-50%) translate(${(vector.x + 1) * widthHalf + obj.offsetScreen.x}px,
         ${(-vector.y + 1) * heightHalf - obj.offsetScreen.y}px
        `;
      }

      const objectData = {
        distanceToCameraSquared: this.getDistanceToSquared(camera, obj)
      };

      RenderDOM.cache().objects.set(obj, objectData);
    }

    for (let i = 0, l = object.children.length; i < l; i += 1) {
      this.renderObject(object.children[i], scene, camera);
    }
  }

  // 根据renderOrder 与 距离设置定位zIndex
  static zOrder() {
    const sorted = result.sort((prev, next) => {
      if (prev.renderOrder !== next.renderOrder) {
        return next.renderOrder - prev.renderOrder;
      }

      const distanceA = RenderDOM.cache().objects.get(a).distanceToCameraSquared;
      const distanceB = RenderDOM.cache().objects.get(b).distanceToCameraSquared;

      return distanceA - distanceB;
    });

    const zMax = sorted.length;

    for (let i = 0, l = sorted.length; i < l; i += 1) {
      sorted[i].element.style.zIndex = zMax - i;
    }
  }

  // 获取两物体世界距离的平方
  static getDistanceToSquared(object1, object2) {
    a.setFromMatrixPosition(object1.matrixWorld);
    b.setFromMatrixPosition(object2.matrixWorld);

    return a.distanceToSquared(b);
  }

  static dispose() {
    RenderDOM.cache().objects = new WeakMap();
  }
}
export default class BiPlatformBox extends Object3D {
  constructor(element = document.createElement('div'), domElement) {
    super();

    this.setElement(element, domElement);

    this.isDom = true;

    this.offsetScreen = new Vector2();

    this.addEventListener('removed', () => {
      this.removeChild();
      RenderDOM.dispose();
    });
  }

  removeChild() {
    if (this.element && this.element instanceof Element && this.element.parentNode !== null) {
      this.element.parentNode.removeChild(this.element);
    }
  }

  setElement(element, domElement) {
    if (!element) return;
    if (element === this.element && element.parentNode === null && domElement) {
      domElement.appendChild(element);
      return;
    }
    this.removeChild();
    this.element = element;

    this.element.style.position = 'absolute';
    this.element.style.left = '0';
    this.element.style.top = '0';
    this.element.style.userSelect = 'none';

    this.domElement = domElement;
    if (domElement) domElement.appendChild(element);
  }

  setOffsetScreen(x, y) {
    this.offsetScreen.set(x, y);
  }
}
