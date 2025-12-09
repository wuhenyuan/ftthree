import LayerNode from './LayerNode';

/**
 * 植被图层节点 - 作为植被实例的容器
 * 继承 LayerNode 以复用图层容器能力
 */
class VegetationLayerNode extends LayerNode {
  static type = 'Vegetation';

  constructor(...args) {
    super(...args);
    this.isVegetationLayerNode = true;
    this.isVegetationNode = true; // 兼容旧代码
    this._isReady = false;

    // 持有 VegetationSystem 的渲染资源组
    this._vegetationGroup = null;
  }

  /**
   * 标记植被系统已就绪
   */
  markReady() {
    this._isReady = true;
  }

  /**
   * 标记植被系统待初始化
   */
  markPending() {
    this._isReady = false;
  }

  /**
   * 设置植被渲染组
   * @param {THREE.Group} group - InstancedMesh2 所在的组
   */
  setVegetationGroup(group) {
    if (this._vegetationGroup && this._vegetationGroup.parent === this) {
      this.remove(this._vegetationGroup);
    }
    this._vegetationGroup = group;
    if (group && group.parent !== this) {
      this.add(group);
    }
  }

  /**
   * 获取植被渲染组
   */
  getVegetationGroup() {
    return this._vegetationGroup;
  }

  /**
   * 覆盖就绪检测 - 植被系统初始化完成才算就绪
   */
  _isReadyInternal() {
    if (!this._isReady) {
      return false;
    }
    return super._isReadyInternal();
  }

  /**
   * 检查是否就绪
   */
  isReady() {
    return this._isReady;
  }
}

// 兼容旧的导出名称
export { VegetationLayerNode as default, VegetationLayerNode };
// 保留旧名称别名
export const VegetationNode = VegetationLayerNode;
