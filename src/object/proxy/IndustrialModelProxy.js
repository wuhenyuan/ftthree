import { Vector3 } from 'three';
// eslint-disable-next-line import/no-cycle
import ModelProxy from './ModelProxy';
import {
  _onChangeRulerEvent,
  _removeFromParentEvent,
  _transformEvent,
  _updateDraftPointsEvent
} from '../../events';
import { ObjectUtils, BaseUtils } from '../../utils';
import DraftManageMixin from './DraftManageMixin';
// import IdleTaskScheduler from '../../utils/IdleTaskScheduler';
// import { AdsorptionDir } from '../../rules/viewer/AdsorptionSetting';
// import extractAndMergeMeshesPreserveHierarchy from '../../utils/mergeObject3D';

// const _scheduler = new IdleTaskScheduler(100, 5);

export default class IndustrialModelProxy extends DraftManageMixin(ModelProxy) {
  static type = 'IndustrialModel';

  constructor(app, params) {
    super(app, params);

    this.isIndustrialModel = true;

    this.boundUpdatePointsHandler = this.updatePoints.bind(this);

    this.boundUpdateTransFormHandler = this.updateTransForm.bind(this);

    this._maxVisibleDistance = null; // 最大显示距离

    this.attachments = [];

    this.useStyle = false;
  }

  applyUpate() {}

  updateTransForm(event) {
    if (BaseUtils.isObject(event)) {
      const { target } = event;
      if (!target || !target.parent) return;
      super.updateTransForm('translate');
      super.updateTransForm('rotate');
      super.updateTransForm('scale');
    } else {
      super.updateTransForm(event);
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

    if (!this.app.objectManger.industrialModelMergeEnabled) {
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
    }

    this.on(_transformEvent.type, this.boundUpdatePointsHandler);

    const scope = this;
    Object.defineProperty(this.node, 'sceneInitializing', {
      get() {
        return scope.app.sceneInitializing;
      }
    });

    // 是否合并处理，规则环境下不合并，非规则环境下合并处理
    Object.defineProperty(this.node, 'industrialModelMergeEnabled', {
      get() {
        return scope.app.objectManger.industrialModelMergeEnabled;
      }
    });

    // isSceneEditing
    Object.defineProperty(this.node, 'isSceneEditing', {
      get() {
        return scope.app.isSceneEditing.bind(scope.app);
      }
    });
  }

  get node() {
    return this._node;
  }

  // 设置最大显示距离
  set maxVisibleDistance(value) {
    if (!BaseUtils.isNumber(value)) return;
    this.node.maxVisibleDistance = value;
  }

  get maxVisibleDistance() {
    return this.node.maxVisibleDistance;
  }

  set modelType(value) {
    this.node.modelType = value;
  }

  get modelType() {
    return this.node.modelType;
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
    this.app.industrialRules.prepare(this);
    this.updatePoints();
    this.node.addEventListener(_updateDraftPointsEvent.type, this.boundUpdatePointsHandler);

    // 工业模型异步编译
    // this.node.addEventListener(`createInstance2End`, () => {
    //   setTimeout(() => {
    //     if (this.node.instance._signCompiled) return;
    //     this.node.instance._signCompiled = true;
    //     // _scheduler.addTask(() => {
    //     // this.node.instance.traverse(el => {
    //     //   if (el.material) {
    //     //     el.material.map = null;
    //     //     el.material.aoMap = null;
    //     //   }
    //     // });
        // this.app.renderer.setRenderTarget(this.app.EffectManager.composer.inputBuffer);
        // this.app.renderer
        //   .compileAsync(this.node.instance, this.app.activeCamera, this.app.scene)
        //   .then(() => {
        //     this.app.renderer.setRenderTarget(null);
        //   });
        // })
      // }, 50);
    // });

    // this.node.renderer = this.app.renderer;
    // this.node.camera = this.app.camera.object;
    // this.node.scene = this.app.scene;
    // this.node.app = this.app;
  }

  copy(source, params) {
    super.copy(source, params);

    // 同步朝向设置
    this.node.model.rotation.copy(source.node.model.rotation);
    this.node.model.updateMatrixWorld(true);
    this.node.proxyGroup.dispatchEvent(_transformEvent);
    this.updateTransForm('rotate');

    // 存在目标父级id，则加入到目标父级下
    if (params.parentId) {
      const parent = this.app.getObjectById(params.parentId);
      if (parent) parent.add(this);
    }

    return this;
  }

  superDeserialize(data) {
    super.superDeserialize(data);
    if (this.node) {
      this.resetProperty('maxVisibleDistance', data);
      this.resetProperty('modelType', data);
    }
  }

  async deserialize(data) {
    const jsonData = { ...data };
    const complete = obj => {
      if (obj) {
        const { hitMeshName, hitObjectId, fitNormal, moveType, hitInstanceId, title } = data;
        this.userData.title = title;
        // if (moveType !== 0) {
        //   const manager = this.app.industrialModelInputManager;
        //   // manager.controller.group.visible = false;
        //   obj.__addScene = false;
        //   manager.update(obj, false);
        //   const industrialParent = this.app.getObjectById(hitObjectId);
        //   if (industrialParent) {
        //     setTimeout(() => {
        //       obj.industrialParent = industrialParent;
        //       const currRule = this.app.industrialRules.rules[obj.url];
        //       if (currRule?.adsorptionRule) {
        //         const { adsorptionRule } = currRule;
        //         const adsorption = this.app.industrialRules.getAdsorptionData(
        //           adsorptionRule,
        //           industrialParent.url,
        //           hitMeshName
        //         );
        //         // if (adsorption && currRule) {
        //         //   const originalQuaternion = obj.node.proxyGroup.quaternion.clone();
        //         //   const _axisZ = AdsorptionDir[adsorption.orientation];
        //         //   // 设置朝向
        //         //   obj.node.proxyGroup.lookAt(
        //         //     obj.node.proxyGroup.position.clone().addScaledVector(_axisZ, 1)
        //         //   );
        //         //   obj.node.proxyGroup.quaternion.multiply(originalQuaternion);
        //         //   obj.node.proxyGroup.updateMatrixWorld(true);
        //         //   obj.node.proxyGroup.dispatchEvent(_transformEvent);
        //         //   if (obj.updateTransForm) obj.updateTransForm('rotate');
        //         // }
        //       }
        //       // const instanceMesh = industrialParent.node.instance.children.find(
        //       //   i => i.name === hitMeshName
        //       // );
        //       // if (instanceMesh) {
        //       //   obj.onlyFit = instanceMesh;
        //       //   obj.fitNormal = new Vector3(...fitNormal);
        //       //   this.app.industrialRules.fitToPoint(obj, {
        //       //     instanceMesh,
        //       //     position: obj.position,
        //       //     object: industrialParent,
        //       //     moveType,
        //       //     hitInstanceId
        //       //   });
        //       // }
        //     }, 500);
        //   }
        // }

        if (data.complete) data.complete(obj);
      }
    };
    super.deserialize({ ...jsonData, complete });
  }
}
