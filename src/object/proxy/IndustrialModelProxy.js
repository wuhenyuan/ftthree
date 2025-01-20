import { Vector3 } from 'three';
// eslint-disable-next-line import/no-cycle
import ModelProxy from './ModelProxy';
import { _onChangeRulerEvent, _removeFromParentEvent, _transformEvent } from '../../events';
import { ObjectUtils } from '../../utils';
import Draft from '../../draft/core/Draft';
import Point from '../../draft/core/Point';

export default class IndustrialModelProxy extends ModelProxy {
  static type = 'IndustrialModel';

  constructor(app, params) {
    super(app, params);

    this.isIndustrialModel = true;

    this._draft = new Draft(`XZ`, this.app);

    this.moveType = Number(params.moveType) || 0;

    this.boundUpdatePointsHandler = this.updatePoints.bind(this);

  }

  set node(value) {
    super.node = value;
    this.node.raycasterManager = this.app.raycasterManager;

    this.node.addEventListener(_onChangeRulerEvent.type, ({ newValue, oldValue, dir }) => {
      const delta = (oldValue - newValue) * 0.001;
      const position = new Vector3().fromArray(this._position).add(dir.clone().multiplyScalar(delta));
      this.position = position.toArray();
      this.app.industrialModelController.update(this);
      // if (this.node === this.app.industrialModelController.target || this.node.proxyGroup === this.app.industrialModelController.target) {
      //   this.app.industrialModelController.update(this);
      // }
    });

    this.one(_removeFromParentEvent.type, () => {
      if (!this._isDisposed) {
        // ObjectUtils.utilsArrayAddNode(this.moveTypeList[this.target.moveType], this.target);
        ObjectUtils.utilsArrayRemoveNode(
          this.app.industrialModelInputManager.moveTypeList[this.moveType],
          this
        );
      }
    });

    this.node.moveType = this.moveType;

    this.on(_transformEvent.type, this.boundUpdatePointsHandler);

  }

  attachModel(...agrs) {
    super.attachModel(...agrs);
    this.updatePoints();

    // proxyGroup.addEventListener(_transformEvent.type, () => {
    //   this.updateInstance();
    // });

    this.node.updatePoints = this.boundUpdatePointsHandler;
  }

  updatePoints(position) {
    const { boxLocal } = this.node;
    if (!this.v1) {
      this.v1 = new Vector3(boxLocal.min.x, boxLocal.min.y, boxLocal.min.z);
      // this.v1 = boxLocal.getCenter();
      // this.v1.y = 0;
    }

    if (!this.v2) {
      this.v2 = new Vector3(boxLocal.min.x, boxLocal.min.y, boxLocal.max.z);
    }

    if (!this.v3) {
      this.v3 = new Vector3(boxLocal.max.x, boxLocal.min.y, boxLocal.max.z);
    }

    if (!this.v4) {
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

    return p;
  }

  get node() {
    return this._node;
  }
}
