import { TransformControls } from 'three/examples/jsm/controls/TransformControls';
import { Mesh, PlaneGeometry, Color, Vector3 } from 'three';
import BaseViewer from './BaseViewer';
import { ObjectUtils } from '../../utils';
import { Layers } from '../../enum';
import AdsorptionSetting, { AdsorptionType } from './AdsorptionSetting';
import EdgesWireframe from '../../utils/EdgesWireframe';

// 吸附设置查看器
export default class AdsorptionSettingViewer extends BaseViewer {
  constructor(owner, domElement) {
    super(owner, domElement);
    this.adsorptionObjects = [];
    this.originSettingObjects = [];

    this.helperGeometry = new PlaneGeometry();
    this.helperGeometry.rotateX(-Math.PI / 2);

    // this.helperMaterial.depthTest = false;
    this.helperMaterial.emissive.set(0xffdd05);
    // this.helperMaterial.color.set(0x00ff00);
    this.transforms = [];

    this.controls.object.position.set(0.4490987935924594, 2.207951373941814, 6.317678968202617);
    this.controls.target.set(1.1674455890787356, 0.5340540689550883, -0.26963443845791646);
    this.controls.update();

    this.flickerObject = null;
  }

  /**
   * @description 设置/获取物体旋转
   * @param {Array<number>} value - 设置物体相对旋转（角度）
   */
  set rotation(value) {
    super.rotation = value;
    this.helpers.forEach(el => {
      this.showHelper(el._object, el);
    });
  }

  // 避免暴露后被直接修改
  get rotation() {
    return super.rotation;
  }

  add(object) {
    super.add(object);
  }

  reset() {
    this.rotation = [0, 0, 0];
    this.clear();
  }

  clear() {
    this.helpers.forEach(el => {
      el.visible = false;
    });
    this.clearAdsorptionObjects();
  }

  clearAdsorptionObjects() {
    this.adsorptionObjects.slice(0).forEach(el => {
      this.removeAdsorptionNode(el.name);
    });
  }

  createHelper() {
    if (this.adsorptionObjects.length > this.helpers.length) {
      const helper = new Mesh(this.helperGeometry, this.helperMaterial);
      EdgesWireframe.create(helper, {
        visible: true,
        color: 0x00ff00
      });
      helper.children[0].layers.set(0);
      helper.children[0].material.depthTest = false;

      helper.renderOrder = 9999999;
      helper.visible = false;

      ObjectUtils.utilsArrayAddNode(this.helpers, helper);

      this.scene.add(helper);

      const arrow = this.createArrow();
      arrow.attach(helper);
      helper._arrow = arrow;

      const typeSetting = new AdsorptionSetting(helper, this);

      return typeSetting.object;
    }

    return this.helpers[this.adsorptionObjects.length - 1];
  }

  createArrow() {
    const transformControls = new TransformControls(this.camera, this.domElement);

    transformControls.addEventListener('dragging-changed', event => {
      const isDragging = event.value;
      this.controls.enabled = !isDragging;
    });

    transformControls.addEventListener('objectChange', event => {
      const { object } = event.target;
      if (object) {
        // 更新偏移量
        object._adsorption.updateOffset();
        this.flickerObject = object._object;
        if (!this.flickerObject._originMaterial) {
          this.flickerObject._originMaterial = this.flickerObject.material.clone();
          this.flickerObject.material = this.flickerObject._originMaterial;
        }
        this.updateOriginSettingObject(object._object);
      }
    });

    transformControls.addEventListener('mouseUp', event => {
      const { object } = event.target;
      if (object) {
        this.flickerObject.material = this.flickerObject._originMaterial;
        this.flickerObject.material.emissive.set(0x000000);
        this.flickerObject = null;
      }
    });

    transformControls.enabled = false;
    transformControls.size = 0.65;
    transformControls.setSpace(`local`);

    this.setTransformControlsChildVisibility(transformControls, {
      // 隐藏XY,YZ,XZ
      state: {
        XY: 0,
        YZ: 0,
        XZ: 0,
        XYZ: 0,
        X: 0,
        Z: 0
      }
    });

    this.transforms.push(transformControls);
    this.scene.add(transformControls);

    return transformControls;
  }

  setTransformControlsChildVisibility(transformControls, { state }) {
    const childNames = Object.keys(state);
    transformControls._gizmo.gizmo.translate.traverse(el => {
      if (childNames.includes(el.name)) {
        ObjectUtils.utilsSetLayers(el, state[el.name] ? Layers.default : Layers.hidden);
      }
    });
    transformControls._gizmo.picker.translate.traverse(el => {
      if (childNames.includes(el.name)) {
        ObjectUtils.utilsSetLayers(el, state[el.name] ? Layers.default : Layers.hidden);
      }
    });
  }

  showHelper(object, helper) {
    const box = ObjectUtils.utilsGetBox(object);
    super.showHelper(object, helper, box);

    const size = object._size;
    const _helper = helper;

    const type =
      AdsorptionType[_helper._adsorption.type] === AdsorptionType[`6`]
        ? _helper._adsorption.lastType
        : _helper._adsorption.type;

    const eps = 0.001;
    // eslint-disable-next-line default-case
    switch (type) {
      case 0:
      case 1:
        _helper.scale.x = size.x;
        _helper.scale.z = size.z;
        if (type === 0) {
          _helper.position.y = box.max.y + eps;
        } else {
          _helper.position.y = box.min.y - eps;
        }
        break;
      case 2:
      case 3:
        _helper.scale.x = size.y;
        _helper.scale.z = size.z;

        if (type === 2) {
          _helper.position.x = box.min.x + eps;
        } else {
          _helper.position.x = box.max.x - eps;
        }
        break;
      case 4:
      case 5:
        _helper.scale.x = size.x;
        _helper.scale.z = size.y;
        if (type === 4) {
          _helper.position.z = box.max.z + eps;
        } else {
          _helper.position.z = box.min.z - eps;
        }
        break;
    }
    // 记录原始坐标
    _helper._originPosition = _helper.position.clone();

    if (AdsorptionType[_helper._adsorption.type] === AdsorptionType[`6`]) {
      // 自定义类型加上偏移量
      _helper.position.add(_helper._adsorption.offset);
    }
  }

  // 添加吸附的节点，可添加多个
  addAdsorptionNode(name, offset) {
    const object = this.getObjectByName(name);
    if (object && !this.adsorptionObjects.includes(object)) {
      ObjectUtils.utilsArrayAddNode(this.adsorptionObjects, object);

      const helper = this.createHelper();
      this.scene.add(helper);
      object._helper = helper;
      object._helper._arrow.attach(object._helper);
      helper._object = object;

      this.showHelper(object, helper);

      this.setAdsorptionType(name, 4, offset);
    }
  }

  // 更新原点设置对象在当前视图的显示
  updateOriginSettingObject(object) {
    if (this.owner.originSettingViewer && this.owner.originSettingViewer.object) {
      let cloneObject = object._originSettingObject;
      if (!object._originSettingObject) cloneObject = this.owner.originSettingViewer.object.clone();
      cloneObject.boxLocal = this.owner.originSettingViewer.object.boxLocal;
      cloneObject.children[0].rotation.copy(
        this.owner.originSettingViewer.object.children[0].rotation
      );
      const newPosition = ObjectUtils.utilsObjectFitToPoint(
        cloneObject,
        object._helper.position,
        this.owner.originSettingViewer.originPosition
      );
      cloneObject.position.copy(newPosition);
      object._originSettingObject = cloneObject;
      this.scene.add(cloneObject);
    }
  }

  /**
   * 设置节点吸附的类型
   *
   * @param {string|number} -name - 节点名称
   * @param {number} -type 6:custom 0:top 1:bottom 2:left 3:right 4:front 5:back
   * @param {Array<number>} offset-偏移值 - 仅在type==6有效
   */
  setAdsorptionType(name, type, offset) {
    const object = this.getObjectByName(name);
    if (object && this.adsorptionObjects.includes(object) && object._helper._adsorption) {
      object._helper._adsorption.type = type;
      object._helper._adsorption.url = this.url;
      if (type !== AdsorptionType[`6`]) {
        object._size = null;
        object._center = null;

        this.showHelper(object, object._helper);

        this.updateOriginSettingObject(object);
      } else if (Array.isArray(offset) && offset.length === 3) {
        object._helper._adsorption.offset = new Vector3().fromArray(offset);
        object._helper.position.add(object._helper._adsorption.offset);
      }
    }
  }

  /**
   * 设置模型朝向
   *
   * @param {string|number} -name - 节点名称
   * @param {number} - 0:top 1:bottom 2:left 3:right 4:front 5:back
   */
  setAdsorptionOrientation(name, value) {
    const object = this.getObjectByName(name);
    if (object && this.adsorptionObjects.includes(object) && object._helper._adsorption) {
      object._helper._adsorption.orientation = value;
    }
  }

  /**
   * 设置模型朝向是否跟随类型同步设置
   *
   * @param {string|number} -name - 节点名称
   * @param {boolean} - true同步 false不同步
   */
  setAdsorptionAutoSyncActive(name, value) {
    const object = this.getObjectByName(name);
    if (object && this.adsorptionObjects.includes(object) && object._helper._adsorption) {
      object._helper._adsorption.autoSyncActive = !!value;
    }
  }

  removeAdsorptionNode(name) {
    const object = this.getObjectByName(name);
    if (object && this.adsorptionObjects.includes(object)) {
      ObjectUtils.utilsArrayRemoveNode(this.adsorptionObjects, object);
      // object.removeFromParent();
      object._originSettingObject.removeFromParent();
      object._helper.removeFromParent();

      object._originSettingObject = null;
      object._helper._object = null;
      object._helper._arrow.detach();
      object._helper.visible = false;
      object._helper = null;
    }
  }

  getObjectByName(name) {
    const object = this.scene.getObjectByName(name);
    if (object && !object.isScene) {
      return object;
    }

    return null;
  }

  onBeforeRender() {
    if (this.flickerObject && this.flickerObject.material) {
      // 动态插值算法
      const timeFactor = Date.now() * 0.002; // 速度系数
      const lerpFactor = (Math.sin(timeFactor * Math.PI) + 1) * 0.5; // [0,1]平滑过渡

      this.flickerObject.material.emissive.lerpColors(
        new Color(0x000000),
        new Color(0x00ff00), // 目标绿色
        lerpFactor
      );
    }
  }
}
