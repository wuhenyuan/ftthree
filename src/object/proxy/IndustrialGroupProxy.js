import { Vector3, Box3 } from 'three';
import GroupProxy from './GroupProxy';
import { _transformEvent, _transformEndEvent } from '../../events';
import Draft from '../../draft/core/Draft';
import Point from '../../draft/core/Point';

const boxLocal = new Box3();

export default class IndustrialGroupProxy extends GroupProxy {
  static type = 'IndustrialGroup';

  constructor(app, params) {
    super(app, params);
    this.isIndustrialGroup = true;
    this.data = null;

    this._isLightweight = false;

    this.isInitBox = false;

    this._children = [];
    if (!this.app.isPreview())
      this._draft = new Draft(`XZ`, this.app);
    this.boundUpdatePointsHandler = this.updatePoints.bind(this);
  }

  get node() {
    return this._node;
  }

  get isLightweight() {
    return this._isLightweight;
  }

  set isLightweight(v) {
    this._isLightweight = v;
  }

  set node(value) {
    super.node = value;
    this.on(_transformEvent.type, this.boundUpdatePointsHandler);
    this.app.industrialModelInputManager.groupList.push(this);

    // 工业组矩阵变换结束后更新包围盒和包围球，避免视裁剪失败
    this.on(_transformEndEvent.type, () => {
      this.app.objectManger.intsanceLayer.traverse(el => {
        if (el.isInstancedMesh2) {
          el.computeBoundingBox();
          el.computeBoundingSphere();
        }
      });
    });
  }

  updatePoints() {
    // 场景编辑状态不生成草图
    if (this.app.isSceneEditing()) return null;
    if (!this._draft) this._draft = new Draft(`XZ`, this.app);
    this.node.generateMultipleSelectBoxLocal(this.node.__children, boxLocal);
    // const { boxLocal } = this.node;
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

    const offset = this.node.position;

    this._draft.reset();
    let p = new Point(this._draft, this.v1.clone().setY(0).add(offset), undefined, true);
    p = new Point(this._draft, this.v2.clone().setY(0).add(offset), undefined, true);
    p = new Point(this._draft, this.v3.clone().setY(0).add(offset), undefined, true);
    p = new Point(this._draft, this.v4.clone().setY(0).add(offset), undefined, true);

    return p;
  }

  // remove(object) {
  //   const { tempBox } = this.node;
  //   if (tempBox && tempBox.parent) {
  //     tempBox.parent.remove(tempBox);
  //     this.node.tempBox = null;
  //   }
  //   super.remove(object);
  // }

  async deserialize(data) {
    const {
      visible,
      complete,
      boxLocal: boxInfo,
      isLightweight,
      lightWeightShowList,
      position,
      rotation,
      scale
    } = data;
    // 初始化时默认显示，确保包围盒计算正确，加载完成的回调再设置为初始值

    // const tempRotation = [...rotation];

    data.rotation = [0, 0, 0];

    if (boxInfo && isLightweight) {
      if (!lightWeightShowList || !lightWeightShowList.length) data.children = [];
      data.children.push({
        id: `${this.id}-Box`,
        name: `${this.id}-Box`,
        type: 'visualBox',
        position,
        rotation,
        scale,
        boxLocal: boxInfo,
        visible: true
      });
      this.isLightweight = isLightweight;
    }

    data.visible = true;
    data.complete = obj => {
      // if (boxInfo && isLightweight) {
      //   this.isLightweight = isLightweight;
      //   this.node.initBox(boxInfo, mesh => {
      //     mesh.position.set(...position);
      //     mesh.rotation.set(...rotation.map(i => MathTool.angleToRadian(i)));
      //     mesh.scale.set(...scale);
      //     scope.app.objectManger.tempBoxLayer.add(mesh);
      //   });
      // }
      complete(obj);
      this.visible = visible;
    };
    super.deserialize(data);
  }
}
