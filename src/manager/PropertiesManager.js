/**
 * @description 全局属性管理
 */

const properties = new Map();

export default class PropertiesManager {
  constructor(app) {
    this.app = app;
  }

  /**
   * @description 获取属性内容
   * @param property
   * @param {object|string|number} 属性值
   */
  get(property) {
    let content = properties.get(property);
    if (content === undefined) {
      content = {};
      properties.set(property, content);
    }

    return content;
  }

  set(property, value) {
    properties.set(property, value);
  }

  /**
   * @description 移除属性内容
   * @param property
   * @param {object|string|number} 属性值
   */
  remove(property) {
    properties.delete(property);
  }

  /**
   * @description 更新属性内容
   * @param {object|string|number} 属性值
   * @param property
   * @param {string|number} key
   * @param {object|string|number} value
   */
  update(property, key, value) {
    properties.get(property)[key] = value;
  }

  dispose() {
    properties.clear();
  }
}
