/* eslint-disable no-case-declarations */
import { Vector3, Plane } from 'three';
/* eslint-disable default-case */
import InputManager from './InputManager';
import { ObjectUtils } from '../utils';
import { DirectY } from '../constants';
import { AdsorptionDir } from '../rules/viewer/AdsorptionSetting';
import { MoveType } from '../rules/viewer/OriginSettingViewer';

export const IndustrialRays = ['rayLeft', 'rayRight', 'rayFront', 'rayBack', 'rayUp', 'rayDown'];
export const IndustrialVals = ['L:', 'R:', 'F:', 'B:', 'U:', 'D:'];

const Mode = {
  Adsorb: 0, // 吸附移动
  Translate: 1, // 平移
  Rotate: 2, // 旋转
  Scale: 3 // 缩放
};

export default class IndustrialModelInputManager extends InputManager {
  static Event = {
    pointerdown: true,
    pointermove: true,
    pointerHover: true,
    pointerup: true,
    pointerleave: true,
    dragstart: true,
    dragover: true,
    resize: false
  };

  constructor(app) {
    super(app);

    this.target = null;

    this.moveTypeList = {};

    this.vertexOnXZPlane = new Vector3();
    this.vertexOnXZPlane.origin = new Vector3();
    this.vertexOnXZPlane.offsetx = 0;
    this.vertexOnXZPlane.offsety = 0;

    this.moveReferencePlane = new Plane();
    this.startPosition = null;

    // 与鼠标当前位置的X/Y坐标齐平的点
    this.pointAlignedAxisX = { find: false, point: new Vector3() };
    this.pointAlignedAxisY = { find: false, point: new Vector3() };

    this.dragstart = false;
    this.dragging = false;
    this.startX = 0;
    this.startY = 0;
    this.dragThreshold = 5; // 设置拖拽距离阈值

    this.groupList = [];

    this.activeView = '3D'; // 默认相机类型

    this._mode = Mode.Translate;

    setTimeout(() => {
      this.app.transform.bindMainControlsObjectChaneEvent(() => {
        if (this.target) {
          this.controller.updateMatrix(this.target);
        }
      });
    });

    return this;
  }

  /**
   * 设置移动模式
   */
  set mode(value) {
    if (Object.values(Mode).includes(value)) {
      this._mode = value;
    }

    if (Object.keys(Mode).includes(value)) {
      this._mode = Mode[value];
    }

    if (this._mode !== Mode.Adsorb) {
      this.app.transform.mainControls.enabled = true;
      this.app.transform.attach(this.target);
      this.setTransformMode();
    } else {
      this.app.transform.enabled = false;
      this.app.transform.detach();
    }
  }

  get mode() {
    return this._mode;
  }

  /**
   * 更新标尺射线
   *
   * @param target
   */
  updateRaycast(target) {
    const _moveTarget = target || this.target;
    if (!_moveTarget) return;
    if (_moveTarget.isProxyGroup && _moveTarget.parent.isIndustrialModelNode) {
      // // 旋转点击中心点不断改变
      // if(_moveTarget.isRotateMesh && _moveTarget.parent.target.isEntity) {
      //     _moveTarget = moveTarget.parent.target;
      // }

      let origin;
      if (this.target.moveType === 3 || this.target.moveType === 7) {
        origin = target.boxLocal.getCenter();
        origin.z = target.boxLocal.min.z + 0.01;
        origin.applyMatrix4(target.matrixWorld);

        if (this.target.hitY) {
          origin.y = this.target.hitY + 0.01;
        }
      }

      if (this.target.moveType === 6) {
        origin = target.boxLocal.getCenter();
        origin.z = target.boxLocal.min.z - 0.01;
        origin.applyMatrix4(target.matrixWorld);
      }

      if (this.target.moveType === 4) {
        origin = target.boxLocal.getCenter();
        origin.z = target.boxLocal.min.z + 0.03;
        origin.applyMatrix4(target.matrixWorld);
      }

      ObjectUtils.utilsComputeMathTools(_moveTarget, false, origin);
      this.setRaycastOriginOffset(_moveTarget);
    }
  }

  /**
   * 更新6个方向射线偏移
   *
   * @param moveTarget
   */
  setRaycastOriginOffset(moveTarget) {
    let size;
    let length;
    let width;
    let height;
    if (moveTarget.isProxyGroup) {
      size = moveTarget.parent.objData.size;
      length = size.length * moveTarget.scale.x;
      width = size.width * moveTarget.scale.y;
      height = size.height * moveTarget.scale.z;
    }

    let dir;
    let raycast;
    IndustrialRays.forEach(ray => {
      raycast = moveTarget[ray];
      dir = raycast.ray.direction;
      switch (ray) {
        case 'rayLeft':
          raycast.ray.origin.add(dir.clone().multiplyScalar(length / 2));
          break;
        case 'rayRight':
          raycast.ray.origin.add(dir.clone().multiplyScalar(length / 2));
          break;
        case 'rayFront':
          raycast.ray.origin.add(dir.clone().multiplyScalar(width / 2));
          break;
        case 'rayBack':
          raycast.ray.origin.add(dir.clone().multiplyScalar(width / 2));
          break;
        case 'rayUp':
          raycast.ray.origin.add(dir.clone().multiplyScalar(height / 2));
          break;
        case 'rayDown':
          raycast.ray.origin.add(dir.clone().multiplyScalar(height / 2));
          break;
      }
    });
  }

  checkInTarget(results) {
    if (results.length) {
      const index = results.findIndex(({ object }) => {
        if (this.target?.isGroup)
          return ObjectUtils.utilsFindParent(object, obj => {
            return obj.id === this.target.id;
          });
        return object.id === this.target?.id;
      });
      if (index) {
        results.unshift(...results.splice(index, 1));
      }
    }
  }

  onMouseDown() {
    this.isDragging = true;
  }

  onMouseUp() {
    this.app.transform.mainControls.enabled = true;

    this.isDragging = false;
  }

  /**
   * 设置Transform控制器模式
   *
   */
  setTransformMode() {
    switch (this.mode) {
      case Mode.Translate:
        this.app.transform.setMode(`translate`);
        break;
      case Mode.Rotate:
        this.app.transform.setMode(`rotate`);
        break;
      case Mode.Scale:
        this.app.transform.setMode(`scale`);
        break;
      default:
        break;
    }
  }

  updateHitPlane(result) {
    const rule = this.app.industrialRules.rules[this.target.url];
    if (rule && rule.adsorptionRule && this.target.onlyFit) {
      const adsorption = this.app.industrialRules.getAdsorptionData(
        rule.adsorptionRule,
        this.target.url,
        this.target.onlyFit.name
      );
      if (adsorption) {
        const _axisZ = AdsorptionDir[adsorption.orientation];
        this.moveReferencePlane.setFromNormalAndCoplanarPoint(
          _axisZ,
          new Vector3().fromArray(result.position)
        );
      }
    } else {
      this.moveReferencePlane.setFromNormalAndCoplanarPoint(DirectY, new Vector3());
    }
  }

  setMouseButtons(enabled) {
    if (enabled) {
      this.app.camera.setMouseButtons({
        left: 'none', // 禁用左键
        middle: 'pan', // 中键平移
        right: 'rotate' // 右键旋转
      });
    } else {
      // 恢复默认
      this.app.camera.setMouseButtons();
    }
  }

  /**
   * 清除信息
   *
   */
  clear() {
    if (this.target) this.target.tempPosition = null;
    this.target = null;

    this.app.raycaster.removeAllInclude();

    this.clearController();
    this.app.industrialRules.reset();
  }

  clearController() {
    this.controller.update();

    this.app.transform.detach();
    this.app.transform.mainControls.enabled = false;
  }

  onLeftDoubleClick() {
    // // eslint-disable-next-line no-useless-return
    // if (this.app.inputManager.controlActivated) return;
  }

  onRightDoubleClick() {
    this.clear();
    this.app.events.emitClickEvent([]);
  }

  get currRule() {
    return this.app.industrialRules.currRule;
  }

  onPointerHover(event) {
    // 重写
    // if (this.target && this.needsIntersect() && this.dragstart && this.mode === Mode.Adsorb) {
    if (this.target && this.dragstart && this.mode === Mode.Adsorb) {
      const deltaX = event.clientX - this.startX;
      const deltaY = event.clientY - this.startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (distance > this.dragThreshold) {
        this.target.visible = true;
        let results = [];
        if (this.target.moveType !== undefined && MoveType[this.target.moveType] !== 'FREE') {
          this.app.raycasterManager.setFromCamera(this.app.input.pointers.world);
          const v3 = this.app.raycasterManager.mainRaycaster.ray.intersectPlane(
            this.moveReferencePlane,
            new Vector3()
          );
          if (v3) {
            const _position = this.target.position.slice(0);
            // this.target.px = this.target.tempPosition[0] + (v3.x - this.startPosition[0]);
            if (MoveType[this.target.moveType] === 'LR') {
              this.target.px = this.target.tempPosition[0] + (v3.x - this.startPosition[0]);
            }

            if (MoveType[this.target.moveType] === 'LRFB') {
              this.target.px = this.target.tempPosition[0] + (v3.x - this.startPosition[0]);
              this.target.pz = this.target.tempPosition[2] + (v3.z - this.startPosition[2]);
            }
            this.controller.group.visible = true;
            this.controller.updateMatrix();
            this.updateRuler(true, _position);
          }
        } else {
          this.target.visible = false;
          const hits = this.currRule.hits && this.currRule.hits.length ? this.currRule.hits : null;
          const targetObject =
            this.activeView === '2D' ? this.app.getObjectById('<<pPlane1>>').node : undefined;
          results = this.app.raycaster.intersectObjects(event, hits || targetObject);
          this.target.visible = true;
        }
        if (results.length > 0) {
          this.onRender(results[0]);
        }
        this.dragging = true;
      }
    }
  }

  // 贴合到点
  fitToPoint(intersectResult, checkRule = true) {
    const _position = this.target.position.slice(0);

    this.app.industrialRules.fitToPoint(this.target, intersectResult);

    this.updateRuler(checkRule, _position);

    return true;
  }

  updateRuler(checkRule, _position) {
    this.controller.group.visible = true;
    this.controller.updateMatrix();

    if (checkRule) {
      const flag = this.app.industrialRules.checkRules();
      if (!flag || this.intersectsBox()) {
        this.target.position = _position;
        this.controller.updateMatrix();
      }
    }
  }

  intersectsBox() {
    const hitObject = this.target.onlyFit;
    let boxIntersect = false;
    if (hitObject && hitObject.collisionTargets && hitObject.collisionTargets.length > 1) {
      let box1;
      if (this.target.node.collisionBox) {
        const { boxLocal } = this.target.node.proxyGroup;
        this.target.node.proxyGroup.boxLocal = this.target.node.collisionBox;
        box1 = ObjectUtils.utilsGetBox(this.target.node.proxyGroup);
        this.target.node.proxyGroup.boxLocal = boxLocal;
      } else {
        box1 = ObjectUtils.utilsGetBox(this.target.node.proxyGroup);
      }
      hitObject.collisionTargets.forEach(el => {
        if (el !== this.target && !boxIntersect) {
          let box2;
          if (el.node.collisionBox) {
            const { boxLocal } = el.node.proxyGroup;
            el.node.proxyGroup.boxLocal = el.node.collisionBox;
            box2 = ObjectUtils.utilsGetBox(el.node.proxyGroup);
            el.node.proxyGroup.boxLocal = boxLocal;
          } else box2 = ObjectUtils.utilsGetBox(el.node.proxyGroup);
          if (box1.intersectsBox(box2)) {
            boxIntersect = true;
          }
        }
      });
    }
    return boxIntersect;
  }

  // rotateCameraAroundY() {
  //   const position = this.app.camera.position.slice(0);
  //   const target = this.app.camera.target.slice(0);
  //   const targetPoint = new Vector3(...target); // 获取目标点
  //   const targetPosition = new Vector3(...position); // 获取相机当前的位置
  //   const angle = -Math.PI / 2; // 90度
  //   const radius = targetPosition.distanceTo(targetPoint); // 计算相机到目标点的距离

  //   // 计算新位置
  //   const newX = target[0] + radius * Math.cos(angle);
  //   const newZ = target[2] + radius * Math.sin(angle);

  //   const radius1 = new Vector3(newX, position[1], newZ).distanceTo(targetPoint);

  //   console.log(radius1);

  //   // 使用 GSAP 平滑移动相机
  // }

  // calculateRotatedVector(
  //   startPoint = new Vector3(...this.app.camera.position),
  //   endPoint = new Vector3(...this.app.camera.target),
  //   distance = 20
  // ) {
  //   const position = this.app.camera.position.slice(0);
  //   const target = this.app.camera.target.slice(0);
  //   // 1. 计算方向向量 D 和单位向量 U
  //   const direction = new Vector3(
  //     endPoint.x - startPoint.x,
  //     endPoint.y - startPoint.y,
  //     endPoint.z - startPoint.z
  //   );
  //   const unitVector = direction.clone().normalize(); // 单位向量

  //   // 2. 绕 x 轴旋转 90 度（垂直于 xz 平面）
  //   const rotationMatrix = new Matrix4();
  //   const theta = Math.PI / 2; // 90 度
  //   rotationMatrix.makeRotationX(theta); // 绕 X 轴的旋转矩阵

  //   const rotatedVector = unitVector.clone().applyMatrix4(rotationMatrix); // 旋转后的向量

  //   // 3. 调整到指定距离
  //   const scaledVector = rotatedVector.clone().normalize().multiplyScalar(distance);

  //   const cameraPosition = startPoint.clone().add(scaledVector); // 起点加上调整向量得到相机位置
  //   const cameraTarget = endPoint.clone(); // 保持目标点

  //   this.app.camera.roamingCamera({
  //     positions: [[0, position[1], position[2]], cameraPosition.toArray()],
  //     targets: [target, cameraTarget.toArray()],
  //     times: [1.5, 1.5]
  //   });

  //   // return {
  //   //   originalUnitVector: unitVector,
  //   //   rotatedUnitVector: rotatedVector,
  //   //   scaledVector
  //   // };
  // }

  setActiveCameraType(type = '2D') {
    const position = this.app.camera.position.slice(0);
    // const sourceRotation = this.app.activeCamera.rotation.toArray().slice(0);
    // const { near, far, fov, aspect } = this.app.activeCamera;
    this.activeView = type;

    const target = this.app.camera.target.slice(0);
    if (type === '2D') {
      this.app.camera.roamingCamera({
        positions: [
          [target[0], 20, target[2] + 1]
          // [0, position[1], 0]
        ],
        targets: [target],
        times: [1.5],
        onEnd: () => {
          this.app.renderCamera.activeCamera = type;
          this.app.getObjectById('<<pPlane1>>').node.material.camera = this.app.activeCamera;
          this.app.industrialModelController.ruler.camera = this.app.activeCamera;
          this.app.activeCamera.position.set(target[0], 20, target[2]);
          // this.app.activeCamera.up.set(0, 0, -1);
          // this.app.activeCamera.lookAt(target[0], 0, target[2]);
          this.app.activeCamera.zoom = 86;
          this.app.activeCamera.updateProjectionMatrix();
          this.app.camera.orbit.target.set(target[0], 0, target[2]);

          this.app.camera.orbit.update();
          this.app.camera.orbit.enableRotate = false; // Disable rotation
          this.mode = Mode.Adsorb; // 设置为吸附模式
          // }
        }
      });
    } else {
      this.app.renderCamera.activeCamera = '3D';
      this.app.activeCamera.updateProjectionMatrix();
      this.app.industrialModelController.ruler.camera = this.app.activeCamera;

      this.app.activeCamera.position.set(...position);
      this.app.activeCamera.lookAt(...target);
      this.app.activeCamera.updateProjectionMatrix();
      this.app.camera.orbit.enableRotate = true; // Enable rotation
      this.mode = Mode.Translate; // 设置为平移模式
    }
    this.app.helperManager.gridPlanes.enabled = type === '2D';
  }

  setCanMovingList(list) {
    this.canMovingList = list || [];
  }

  handlePlaceMent(position, isMoving = true) {
    // if (!this.target || !isMoving || this.canMovingList.includes(this.target.id)) return;
    if (!this.target) return;
    const newPostion = this.app.helperManager.gridPlanes.handleGridRect(this.target.id, position);
    this.target.fitToPoint(newPostion);
    this.updateRuler(true, newPostion.slice(0));
  }

  onRender(result) {
    if (this.activeView === '2D') {
      this.handlePlaceMent(result.position);
      return;
    }
    if (
      this.target.moveType &&
      MoveType[this.target.moveType] !== `FREE`
      // || this.moveTypeList[this.target.moveType]?.length < 2
    ) {
      this.fitToPoint(result);
      return;
    }

    this.pointAlignedAxisX.find = false;
    this.pointAlignedAxisY.find = false;
    this.fitToPoint(result);

    const alignedVector3 = this.findAlignedPoint();
    if (!alignedVector3) return;

    const { position } = result;
    if (this.pointAlignedAxisX.find || this.pointAlignedAxisY.find) {
      if (alignedVector3.x) {
        position[0] += alignedVector3.x;
      }

      if (alignedVector3.z) {
        position[2] += alignedVector3.z;
      }

      this.fitToPoint({
        ...result,
        position
      });
    }
  }

  // 查找齐平的点
  findAlignedPoint() {
    if (!this.target._draft) return new Vector3();
    const { pointAlignedAxisX, pointAlignedAxisY } = this;

    let list = [];
    if (this.target.parent) {
      list = this.target.parent.children;
    } else {
      const finds = this.app.industrialModelInputManager.objects.groupLayer.children.concat(
        this.app.industrialModelInputManager.objects.industrialModelLayer.children
      );
      finds.forEach(el => {
        const obj = this.app.getObjectByNode(el);
        if (
          obj._draft &&
          obj !== this.target &&
          !ObjectUtils.utilsFindParent(obj, o => o === this.target)
        )
          list.push(obj);
      });
    }
    for (let i = 0; i < this.target._draft.points.length; i++) {
      this.vertexOnXZPlane.copy(this.target._draft.points[i].point);
      this.vertexOnXZPlane.origin
        .copy(this.vertexOnXZPlane)
        .applyMatrix4(this.target._draft.matrixInverse);
      this.vertexOnXZPlane._id = this.target._draft.points[i].id;
      for (let j = 0; j < list.length; j++) {
        if (list[j] === this.target || !list[j]._draft) continue;
        list[j]._draft.points.forEach(this.checkAndSetAlignedXYPoint.bind(this));
      }
    }

    // const ratio = 0.001;
    const alignedVector3 = new Vector3();
    // // 尽量让点的坐标精确在毫米
    if (pointAlignedAxisX.find) alignedVector3.y = pointAlignedAxisX.point.y;
    if (pointAlignedAxisY.find) alignedVector3.x = pointAlignedAxisY.point.x;

    alignedVector3.applyMatrix4(this.target._draft.matrix);

    return alignedVector3;
  }

  checkAndSetAlignedXYPoint(point) {
    // eslint-disable-next-line no-unused-expressions
    !this.pointAlignedAxisX.find &&
      this.checkAndSetAlignedPoint(this.pointAlignedAxisX, 'y', point);
    // eslint-disable-next-line no-unused-expressions
    !this.pointAlignedAxisY.find &&
      this.checkAndSetAlignedPoint(this.pointAlignedAxisY, 'x', point);
  }

  checkAndSetAlignedPoint(alignedAxis, axis, point) {
    if (
      axis === 'x'
        ? point.alignY(this.vertexOnXZPlane.origin)
        : point.alignX(this.vertexOnXZPlane.origin)
    ) {
      // eslint-disable-next-line no-param-reassign
      alignedAxis.find = true;

      // eslint-disable-next-line no-param-reassign
      alignedAxis.point[axis] = point.pointOrigin[axis] - this.vertexOnXZPlane.origin[axis];
    }
  }

  intersectPoints() {}

  get controller() {
    return this.app.industrialModelController;
  }

  needsIntersect() {
    return this.app.raycaster.includes.length > 0;
  }

  onPointerMove() {
    // 重写
    // if (!this.enabled) return;
    // if (this.pointers.id === undefined) return;
    // const results = this.app.raycaster.intersectObjects(
    //   event,
    //   [
    //     this.objects.modelLayer,
    //     this.objects.layer,
    //     this.objects.tileSetLayer,
    //     this.objects.intsanceLayer,
    //     this.objects.guassianLayer
    //   ],
    //   true
    // );
    // console.log(results);
  }

  onPointerDown(event) {
    if (!this.enabled) return;
    // 检查是否是右键点击
    if (event.button === 2) {
      const currentTime = Date.now();
      if (currentTime - this.lastRightClickTime < 300) {
        this.onRightDoubleClick(event); // 触发双击事件处理函数
      }
      this.lastRightClickTime = currentTime;
    } else if (event.button === 0) {
      const currentTime = Date.now();
      if (currentTime - this.lastLeftClickTime < 300) {
        this.onLeftDoubleClick(event); // 触发双击事件处理函数
      }

      this.lastLeftClickTime = currentTime;

      const hitRulerText = this.controller.ruler.onDblclick(event, true);
      // 接触到文本跳过
      if (hitRulerText) return;

      // transformControls控制器选中优先级最高
      if (this.mode !== Mode.Adsorb && this.app.transform.mainControls.axis) {
        return;
      }

      // 清理之前的包含对象，确保射线检测状态正确
      this.app.raycaster.removeAllInclude();
      this.app.raycaster.addInclude('industrialModel');
      this.app.raycaster.addInclude('twinRunner');
      const results = this.app.raycaster.intersectObjects(event);
      // 新增默认选中target 若target为空，则选中第一个工业对象
      if (this.target) this.checkInTarget(results);

      if (results.length) {
        const { object } = results[0];
        // 非工业对象无法选中
        if (!(object.isIndustrialModel || object.isTwinRunner)) return;
        if (this.target && ObjectUtils.utilsFindParent(results[0].object, o => o === this.target)) {
          results[0].object = this.target;
        }
        this.setMouseButtons(true);
        this.dragstart = true;
        this.dragging = false;
        this.startX = event.clientX;
        this.startY = event.clientY;

        switch (this.mode) {
          case Mode.Adsorb:
            this.update(object);
            if (this.activeView === '2D') {
              this.updateHitPlane(results[0]);
              this.app.helperManager.gridPlanes.resizeGreenRect(object);
            }
            this.startScreenPostion = [event.clientX, event.clientY].slice(0);
            this.startPosition = results[0].position.slice(0);
            this.target.tempPosition = this.target.position.slice(0);
            break;
          case Mode.Translate:
          case Mode.Rotate:
          case Mode.Scale:
            // 拖入后不执行规则
            // this.update(results[0].object, true, false);
            break;
        }
      }
    }
  }

  onPointerUp(event) {
    if (!this.enabled || this.app.inputManager.controlActivated || event.button !== 0) return;
    if (this.dragstart) {
      switch (this.mode) {
        case Mode.Translate:
        case Mode.Rotate:
        case Mode.Scale:
          // 拖入后不执行规则
          // this.update(results[0].object, true, false);
          break;
        case Mode.Adsorb:
          this.isMoving =
            this.startScreenPostion.toString() !== [event.clientX, event.clientY].toString();
          break;
      }
      this.setMouseButtons();
      this.dragstart = false;
      this.dragging = false;
      this.startPosition = null;

      // 清理包含对象，避免重复添加
      this.app.raycaster.removeAllInclude();
      this.app.raycaster.addInclude('industrialModel');
      this.app.raycaster.addInclude('twinRunner');
      const results = this.app.raycaster.intersectObjects(event);

      this.app.events.emitClickEvent(results);
      this.app.events.emitClickSelectedEvent(results[0]); // 触发指针抬起事件
      this.app.events.emitPointerEvent(event, undefined, results); // 触发指针事件
      if (this.target && this.target.isIndustrialModel && this.mode === Mode.Adsorb) {
        this.controller.emitTransformEndEvent(this.target);
      }
      this.startScreenPostion = [];
      this.isMoving = false;
      // this.app.raycaster.removeAllInclude();
    }
  }

  onPointerCancel() {
    // 重写
  }

  onKeyDown() {
    // 重写
  }

  onKeyUp() {
    // 重写
  }

  onBeforeUnload() {
    // 重写
  }

  onDragStart() {
    // 重写
    // console.log(event);
  }

  onDragOver() {}

  loadModel({ url, name, moveType, modelType, event, id, complete }) {
    this.app.create({
      type: 'industrialModel',
      url,
      id,
      name,
      moveType,
      modelType,
      useInstance: true,
      complete: obj => {
        console.log(obj);
        this.controller.group.visible = false;
        obj.__addScene = false;
        // obj
        this.update(obj);
        console.log(event);
        this.app.inputManager.updatePointer(event);
        const results = this.app.raycaster.intersectObjects(
          event,
          this.currRule.hits && this.currRule.hits.length ? this.currRule.hits : undefined
        );

        if (results.length) {
          if (moveType === '0')
            results[0].position = this.app.helperManager.gridPlanes.adjustedValue(
              results[0].position
            );

          // this.app.industrialRules.updateForward(results[0].position, results[0].object);
          const flag = this.fitToPoint(results[0], false);

          // 接触面异常移除
          if (!flag) {
            this.loadError(obj);
            return;
          }

          if (results[0].object) {
            const flag1 = this.app.industrialRules.checkRules(
              results[0].instanceMesh,
              results[0].instanceId
            );

            // 无法通过规则移除
            if (!flag1) {
              this.loadError(obj);
              return;
            }
          }

          obj.onlyFit = results[0].instanceMesh;

          // this.app.industrialRules.addOnlyType(
          //   results[0].instanceMesh,
          //   results[0].object,
          //   obj,
          //   moveType,
          //   results[0].instanceId
          // );

          // obj.fitNormal = new Vector3().fromArray(results[0].normal);

          this.controller.update(obj);

          // // 碰撞后移除
          // if (this.intersectsBox()) {
          //   this.loadError(obj);
          //   return;
          // }
        } else {
          this.loadError(obj);
          if (complete) complete(null);
          this.clear();
          return;
        }

        obj.industrialParent = results[0].object;

        if (this.activeView === '2D') {
          this.app.helperManager.gridPlanes.initRedRectPlane(obj);
          this.app.helperManager.gridPlanes.resizeGreenRect(obj);
          this.handlePlaceMent(results[0].position, false);
        }

        if (complete) {
          complete(obj);
        }
        this.clear();
      }
    });
  }

  loadError(obj) {
    this.app.remove(obj);
    this.clear();
  }

  // 执行工业规则
  executeIndustrialRules(object, addRayCast, addHighLight) {
    this.app.industrialRules.execute(object, addRayCast, addHighLight);
  }

  addList(object) {
    if (!this.moveTypeList[object.moveType]) this.moveTypeList[object.moveType] = [];

    ObjectUtils.utilsArrayAddNode(this.moveTypeList[object.moveType], object);
  }

  update(objects, isShow = true, executeRule = true) {
    if (!this.enabled) return;
    if (Array.isArray(objects)) {
      this.app.raycaster.removeAllInclude();
      objects.forEach(el => {
        this.addList(el);
      });

      this.controller.attach(objects);
    } else {
      // 记录上一个目标
      if (this.target !== this.lastTarget) this.lastTarget = this.target;

      this.target = objects;

      this.addList(this.target);

      this.app.raycaster.removeAllInclude();

      if (executeRule) this.executeIndustrialRules(this.target, true, !this.dragstart);

      if (isShow) {
        this.controller.attach(objects);
        if (this.mode !== Mode.Adsorb) {
          this.app.transform.mainControls.enabled = true;
          this.app.transform.attach(this.target);
          this.setTransformMode();
        }
      }
    }
  }

  prepare(obj) {
    this.clear();
    this.executeIndustrialRules(obj, false, true);
  }
}
