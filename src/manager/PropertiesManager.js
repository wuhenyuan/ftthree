/**
 * @description 全局属性管理
 */

export default class PropertiesManager {
  constructor(app) {
    this.app = app;
    this.properties = new Map();
  }

  /**
   * @description 获取属性内容
   * @param property
   * @param {object|string|number} 属性值
   */
  get(property) {
    let content = this.properties.get(property);
    if (content === undefined) {
      content = {};
      this.properties.set(property, content);
    }

    return content;
  }

  /**
   * @description 移除属性内容
   * @param property
   * @param {object|string|number} 属性值
   */
  remove(property) {
    this.properties.delete(property);
  }

  /**
   * @description 更新属性内容
   * @param {object|string|number} 属性值
   * @param property
   * @param {string|number} key
   * @param {object|string|number} value
   */
  update(property, key, value) {
    this.properties.get(property)[key] = value;
  }

  dispose() {
    this.properties.clear();
  }
}
