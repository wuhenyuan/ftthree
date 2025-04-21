import { ObjectUtils, MathTool } from '../../utils';

let _IDCounter = 0;
/**
 * @description 基础样式类
 */
export default class BaseStyle {
  constructor(object) {
    this.objects = []; // 兼容共享材质问题，单一style可以对应多个object
    this.uuid = MathTool.generateUUID();
    this._IDCounter = _IDCounter++;

    this.add(object);
  }

  reset() {}

  get properties() {
    return this.object?.app?.properties;
  }

  resetProperty(property, data) {
    // 兼容环境反射
    if (property === 'envMap' && data.reflectType === 'environment') return;
    if (property === `mapRotation` && this.isWater2) return; // water2不支持更改mapRotation
    if (
      data[property] !== undefined &&
      data[property] !== this[property] &&
      !Number.isNaN(data[property])
    )
      this[property] = data[property];
  }

  resetProperties(properties, data) {
    properties.forEach(property => {
      this.resetProperty(property, data);
    });
  }

  saveDefaultMessage() {}

  get object() {
    return this.objects[0];
  }

  get node() {
    return this.object?.node;
  }

  /**
   * @description 设置/删除关联对象，单一style可对应多对象
   * @param obj
   * @param {object} value -proxy
   */
  add(obj) {
    let needsCreateWireframe = false;
    if (!this.objects.includes(obj) && this.objects.length) {
      needsCreateWireframe = true;
    }
    ObjectUtils.utilsArrayAddNode(this.objects, obj);

    this.entering = false; // 共享材质恢复时避免后续加入的没有正确切换材质

    // 材质线框基于节点的，这些需额外处理
    if (needsCreateWireframe && this.wireframe) this.createWireframe();
  }

  remove(obj) {
    ObjectUtils.utilsArrayRemoveNode(this.objects, obj);
  }

  /**
   * 将对象调整到第一位
   *
   * @param object
   */
  unshiftObject(object) {
    const index = this.objects.indexOf(object);

    if (index > -1) {
      this.objects.splice(index, 1);
      this.objects.unshift(object);
    }
  }

  exit() {}

  enter() {}
}
