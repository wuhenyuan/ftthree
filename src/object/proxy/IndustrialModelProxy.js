import { Vector3 } from 'three';
// eslint-disable-next-line import/no-cycle
import ModelProxy from './ModelProxy';
import { _onChangeRulerEvent, _removeFromParentEvent, _transformEvent } from '../../events';
import { ObjectUtils, BaseUtils } from '../../utils';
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

    this.boundUpdateTransFormHandler = this.updateTransForm.bind(this);

    this.attachments = [];
  }

  updateTransForm(obj) {
    if (BaseUtils.isObject(obj)) {
      const { target } = obj;
      if (!target || !target.parent) return;
      super.updateTransForm('translate');
      super.updateTransForm('rotate');
      super.updateTransForm('scale');
    } else {
      super.updateTransForm(obj);
    }
  }

  createNode(data) {
    super.createNode(data);
    this.node.addEventListener(`change`, this.boundUpdateTransFormHandler);
  }

  addAttachment(object, hitMesh) {
    if (!object) return;
    ObjectUtils.utilsArrayAddNode(this.attachments, object);
    object.hitMesh = hitMesh;
    object.hitObject = this;
    object.updateLocalMatrix();
  }

  removeAttachment(object) {
    if (!object) return;
    ObjectUtils.utilsArrayRemoveNode(this.attachments, object);

    this.app.industrialRules.removeOnlyType(
      object.hitMesh,
      object.hitObject,
      object,
      object.moveType,
      object.node.proxyGroup.matrix._instanceId
    );
    object.hitMesh = null;
    object.hitObject = null;
  }

  updateLocalMatrix() {
    if (this.node.updateLocalMatrix) this.node.updateLocalMatrix(this.hitObject.node.proxyGroup);
  }

  set node(value) {
    super.node = value;
    this.node.raycasterManager = this.app.raycasterManager;

    this.node.addEventListener(_onChangeRulerEvent.type, ({ newValue, oldValue, dir }) => {
      const delta = (oldValue - newValue) * 0.001;
      const position = new Vector3()
        .fromArray(this._position)
        .add(dir.clone().multiplyScalar(delta));
      this.position = position.toArray();
      this.app.industrialModelController.update(this);
    });

    this.one(_removeFromParentEvent.type, () => {
      if (!this._isDisposed) {
        // ObjectUtils.utilsArrayAddNode(this.moveTypeList[this.target.moveType], this.target);
        console.log('remove');
        ObjectUtils.utilsArrayRemoveNode(
          this.app.industrialModelInputManager.moveTypeList[this.moveType],
          this
        );

        if (this.hitObject) {
          this.hitObject.removeAttachment(this);
        }
      }
    });

    this.node.moveType = this.moveType;

    this.on(_transformEvent.type, this.boundUpdatePointsHandler);
  }

  removeFromParent(...agrs) {
    super.removeFromParent(...agrs);
    this.off(_transformEvent.type, this.boundUpdatePointsHandler);

    ObjectUtils.utilsTraverseData(
      this,
      object => {
        if (object !== this) object.removeFromParent(); // remove child
      },
      undefined,
      `attachments`
    );
  }

  attachModel(...agrs) {
    super.attachModel(...agrs);
    this.updatePoints();

    this.node.updatePoints = this.boundUpdatePointsHandler;
  }

  deserialize(data) {
    const jsonData = { ...data };
    const complete = obj => {
      if (obj) {
        const { hitMeshName, hitObjectId, fitNormal, moveType, hitInstanceId } = data;
        if (moveType !== 0) {
          // const manager = this.app.industrialModelInputManager;
          // manager.controller.group.visible = false;
          obj.__addScene = false;
          // manager.update(obj, false);
          const industrialParent = this.app.getObjectById(hitObjectId);
          if (industrialParent) {
            setTimeout(() => {
              obj.industrialParent = industrialParent;
              const instanceMesh = industrialParent.node.instance.children.find(
                i => i.name === hitMeshName
              );
              if (instanceMesh) {
                obj.onlyFit = instanceMesh;
                obj.fitNormal = new Vector3(...fitNormal);
                this.app.industrialRules.addOnlyType(
                  instanceMesh,
                  industrialParent,
                  obj,
                  moveType,
                  hitInstanceId
                );
              }
            }, 500);
          }
        }

        if (data.complete) data.complete(obj);
      }
    };
    super.deserialize({ ...jsonData, complete });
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

  get node() {
    return this._node;
  }
}
