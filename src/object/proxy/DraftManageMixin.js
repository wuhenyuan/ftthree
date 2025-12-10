import { Vector3 } from 'three';
import { ObjectUtils } from '../../utils';
import Draft from '../../draft/core/Draft';
import Point from '../../draft/core/Point';

/**
 * 草图管理的属性方法
 *
 * @param ObjectClass
 */
/**
 * @param ObjectClass
 */
export default function DraftManageMixin(ObjectClass) {
  return class extends ObjectClass {
    constructor(...args) {
      super(...args);
      // this._draft = new Draft(`XZ`, this.app);
    }

    updatePoints({position, forceUpdate} = {}) {
      // 场景编辑状态不生成草图
      if (this.app.isSceneEditing()) return null;
      if (!this._draft) this._draft = new Draft(`XZ`, this.app);
      const { boxLocal } = this.node;
      if (!boxLocal || boxLocal.isEmpty()) return null;
     /*
       0___3
     1/___2/
     */
      if (!this.v1 || forceUpdate) {
        this.v1 = new Vector3(boxLocal.min.x, boxLocal.min.y, boxLocal.min.z);
      }

      if (!this.v2 || forceUpdate) {
        this.v2 = new Vector3(boxLocal.min.x, boxLocal.min.y, boxLocal.max.z);
      }

      if (!this.v3 || forceUpdate) {
        this.v3 = new Vector3(boxLocal.max.x, boxLocal.min.y, boxLocal.max.z);
      }

      if (!this.v4 || forceUpdate) {
        this.v4 = new Vector3(boxLocal.max.x, boxLocal.min.y, boxLocal.min.z);
      }

      let offset;
      if (position) {
        offset = position;
      } else {
        offset = this.node.proxyGroup ? this.node.proxyGroup.position : this.node.position;
      }

      this._draft.reset();
      let p = new Point(this._draft, this.v1.clone().setY(0).add(offset), undefined, true);
      p = new Point(this._draft, this.v2.clone().setY(0).add(offset), undefined, true);
      p = new Point(this._draft, this.v3.clone().setY(0).add(offset), undefined, true);
      p = new Point(this._draft, this.v4.clone().setY(0).add(offset), undefined, true);

      ObjectUtils.utilsTraverseData(
        this,
        obj => {
          if (obj !== this) obj.node.change(obj.hitObject.node.proxyGroup);
        },
        undefined,
        `attachments`
      );

      if (this.hitObject && this.hitObject.isIndustrialModel) {
        this.updateLocalMatrix();
      }

      return p;
    }
  };
}
