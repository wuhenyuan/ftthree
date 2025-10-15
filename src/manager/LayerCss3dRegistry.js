/* eslint-disable no-param-reassign */

/**
 * 判断节点是否需要参与 CSS3D 渲染
 *
 * @param {Object3D} node - Three.js 节点
 * @returns {boolean} 是否需要 CSS3D 渲染
 */
const isCss3dNode = node => {
  if (!node) return false;
  if (node.ignoreCss3d) return false;
  if (node.isIconNode) return true;
  if (node.userData?.css3d === true) return true;
  if (node._hasDom === true && node.children?.length) return true;
  return false;
};

/**
 * Layer CSS3D 渲染注册器
 * 负责维护 layer 下需要 CSS3D 渲染的节点集合，避免每帧遍历整棵树
 * 核心思路：创建/删除图标时显式标记，渲染时只处理已标记节点，减少性能开销
 */
export default class LayerCss3dRegistry {
  constructor(layer) {
    // 存储所有需要 CSS3D 渲染的节点引用
    this.targets = new Set();
    // 绑定的 layer 容器，用于判断节点归属和查找顶层节点
    this._layer = layer;
  }

  /**
   * 追踪节点，将其加入 CSS3D 渲染列表
   *
   * @param {Object3D} node - 要追踪的节点
   */
  track(node) {
    if (!node) return;
    if (!this._isUnderLayer(node)) return;
    // 单个节点加入 registry，同时递归收集其 CSS3D 子节点
    this._collect(node);
  }

  /**
   * 批量追踪节点树（LayerNode、Group 等容器）
   *
   * @param {Object3D} node - 根节点
   */
  trackTree(node) {
    if (!node) return;
    if (!this._isUnderLayer(node)) return;
    this._collect(node);
  }

  /**
   * 取消追踪节点，将其从 CSS3D 渲染列表移除
   *
   * @param {Object3D} node - 要移除的节点
   */
  untrack(node) {
    if (!node) return;
    this.targets.delete(node);
  }

  /**
   * 从 registry 中移除节点并清理所有后代
   *
   * @param {Object3D} node - 根节点
   */
  untrackTree(node) {
    if (!node) return;
    this.targets.delete(node);
    node.children?.forEach(child => this.untrackTree(child));
  }

  /**
   * 获取当前帧需要渲染的可见节点列表
   * 会自动清理已脱离 layer 的节点
   *
   * @returns {Array<Object3D>} 可见的 CSS3D 节点数组
   */
  getVisibleTargets() {
    const results = [];
    this.targets.forEach(node => {
      // 节点已脱离 layer 或被移除，清理缓存
      if (!this._isUnderLayer(node)) {
        this.targets.delete(node);
        return;
      }
      // 过滤掉不可见的节点
      if (node.visible === false) return;
      results.push(node);
    });
    return results;
  }

  /**
   * 准备渲染：临时隐藏非 CSS3D 节点（通常是模型）
   * 通过找到需要渲染节点的顶层父节点，只隐藏与其同级的其他节点
   *
   * @param {Array<Object3D>} nodes - 需要渲染的 CSS3D 节点列表
   * @returns {{render: boolean, hidden: Array, targets: Array}} 渲染上下文对象
   */
  prepareForRender(nodes) {
    const layer = this._layer;
    if (!layer) return { render: false, hidden: [], targets: [] };

    const topLevel = new Set();
    nodes.forEach(node => {
      const root = this._getTopLevelNode(node);
      if (root) topLevel.add(root);
    });

    if (topLevel.size === 0) return { render: false, hidden: [], targets: [] };

    const hidden = [];
    layer.children.forEach(child => {
      if (topLevel.has(child)) return;
      if (child.visible) {
        hidden.push(child);
        child.visible = false;
      }
    });

    // 确保顶层节点本身可见
    topLevel.forEach(node => {
      node.visible = true;
    });

    return { render: true, hidden, targets: Array.from(topLevel) };
  }

  /**
   * 渲染完成后恢复被隐藏的节点
   *
   * @param {{hidden: Array}} data - prepareForRender 返回的上下文
   */
  restoreAfterRender(data) {
    if (!data) return;
    const { hidden = [] } = data;
    hidden.forEach(node => {
      node.visible = true;
    });
  }

  /**
   * 判断节点是否挂在 layer 之下（包括嵌套在 LayerNode 中）
   *
   * @param {Object3D} node - 要检查的节点
   * @returns {boolean} 是否在 layer 之下
   * @private
   */
  _isUnderLayer(node) {
    let current = node;
    const layer = this._layer;
    while (current) {
      if (current === layer) return true;
      current = current.parent;
    }
    return false;
  }

  /**
   * 获取节点在 layer.children 中的顶层祖先
   * 例如：layer > LayerNode > IconNode，会返回 LayerNode
   *
   * @param {Object3D} node - 要查找的节点
   * @returns {Object3D|null} 顶层祖先节点或 null
   * @private
   */
  _getTopLevelNode(node) {
    const layer = this._layer;
    let current = node;
    while (current && current.parent && current.parent !== layer) {
      current = current.parent;
    }
    if (current && current.parent === layer) return current;
    return null;
  }

  /**
   * 递归收集节点及其子节点中的 CSS3D 对象
   *
   * @param {Object3D} node - 起始节点
   * @private
   */
  _collect(node) {
    if (!node) return;
    if (isCss3dNode(node)) {
      this.targets.add(node);
    }
    node.children?.forEach(child => this._collect(child));
  }
}


