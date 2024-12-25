import { ObjectUtils } from '../../../utils';

// 计算图标渲染zOrder
export default class ComputeZOrder {
  static _cache = {
    objects: new WeakMap()
  };

  static icons = [];

  static add(node) {
    ObjectUtils.utilsArrayAddNode(this.icons, node);
  }

  static remove(node) {
    ObjectUtils.utilsArrayRemoveNode(this.icons, node);
  }

  static filterIcons = () => {
    return this.icons.filter(
      // item => item.visible && item.parent && item._loadEnd && item.fixedSizeFlag
      item => item.visible && item.parent
    );
  };

  static update = e => {
    const arr = this.filterIcons();
    const { camera } = e;
    arr.forEach(el => {
      const objectData = {
        distanceToCameraSquared: ObjectUtils.utilsGetDistanceToSquared(camera, el)
      };

      this._cache.objects.set(el, objectData);
    });

    this.zOrder(arr);
  };

  static onAfterRender = () => {};

  static zOrder(_result) {
    const sorted = _result.sort((a, b) => {
      if (a.renderOrder !== b.renderOrder) {
        return b.renderOrder - a.renderOrder;
      }

      const distanceA = this._cache.objects.get(a).distanceToCameraSquared;
      const distanceB = this._cache.objects.get(b).distanceToCameraSquared;

      return distanceA - distanceB;
    });

    for (let i = 0, l = sorted.length; i < l; i++) {
      sorted[i]._zOrder = i;
    }
  }

  static dispose() {
    this._cache.objects = new WeakMap();
    this.icons = [];
  }
}
