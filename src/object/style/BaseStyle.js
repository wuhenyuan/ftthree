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
    if (data[property] !== undefined && data[property] !== this[property])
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
    ObjectUtils.utilsArrayAddNode(this.objects, obj);
  }

  remove(obj) {
    ObjectUtils.utilsArrayRemoveNode(this.objects, obj);
  }

  exit() {}

  enter() {}
}
