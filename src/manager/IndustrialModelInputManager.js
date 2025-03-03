/* eslint-disable no-case-declarations */
import { Vector3, Plane, Box3 } from 'three';
/* eslint-disable default-case */
import InputManager from './InputManager';
import { ObjectUtils } from '../utils';
import { DirectZ, ContraryZ } from '../constants';

export const IndustrialRays = ['rayLeft', 'rayRight', 'rayFront', 'rayBack', 'rayUp', 'rayDown'];
export const IndustrialVals = ['L:', 'R:', 'F:', 'B:', 'U:', 'D:'];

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

    // this.bindmousemove = this.onMouseMove.bind(this);
    // this.bindmousedown = this.onMouseDown.bind(this);
    // this.bindmouseup = this.onMouseUp.bind(this);

    // this.app.domElement.addEventListener('mousemove', this.bindmousemove);
    // this.app.domElement.addEventListener('mousedown', this.bindmousedown);
    // this.app.domElement.addEventListener('mouseup', this.bindmouseup);

    return this;
  }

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

  setRaycastOriginOffset(moveTarget) {
    let size;
    let length;
    let width;
    let height;
    if (moveTarget.isProxyGroup) {
      size = moveTarget.parent.objData.size;
      length = size.length;
      width = size.width;
      height = size.height;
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

  onMouseMove(event) {
    const { enabled, target } = this.app.transform.isDragging;
    if (enabled && target && target.isIndustrialGroupNode) {
      const deltaX = event.clientX - this.startX;
      const deltaY = event.clientY - this.startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (distance > this.dragThreshold) {
        // const results = this.app.raycaster.intersectObjects(event);
        const { pointAlignedAxisX, pointAlignedAxisY } = this;
        const targetObj = this.app.getObjectById(target.userData.__pId);

        this.pointAlignedAxisX.find = false;
        this.pointAlignedAxisY.find = false;
        let alignedVector3;

        for (let i = 0; i < targetObj._draft.points.length; i++) {
          this.vertexOnXZPlane.copy(targetObj._draft.points[i].point);
          this.vertexOnXZPlane.origin
            .copy(this.vertexOnXZPlane)
            .applyMatrix4(targetObj._draft.matrixInverse);
          this.vertexOnXZPlane._id = targetObj._draft.points[i].id;
          for (let j = 0; j < this.groupList.length; j++) {
            if (this.groupList[j] === targetObj) continue;
            this.groupList[j]._draft.points.forEach(this.checkAndSetAlignedXYPoint.bind(this));
          }
          alignedVector3 = new Vector3();
          // // 尽量让点的坐标精确在毫米
          if (pointAlignedAxisX.find) alignedVector3.y = pointAlignedAxisX.point.y;
          if (pointAlignedAxisY.find) alignedVector3.x = pointAlignedAxisY.point.x;

          alignedVector3.applyMatrix4(targetObj._draft.matrix);
        }

        const position = target.position.toArray();
        if (this.pointAlignedAxisX.find || this.pointAlignedAxisY.find) {
          if (alignedVector3.x) {
            position[0] += alignedVector3.x;
          }

          if (alignedVector3.z) {
            position[2] += alignedVector3.z;
          }
          const point = new Vector3().fromArray(position);
          const boxLocal = new Box3();
          const _v3 = new Vector3();
          target.generateMultipleSelectBoxLocal(target.__children, boxLocal);
          const vLocal = boxLocal.getCenter(_v3);
          vLocal.y = boxLocal.min.y;
          const delta = target.localToWorld(new Vector3().sub(vLocal)).sub(target.position);
          const newPosition = point.clone().add(delta).toArray();
          // console.log(newPosition, 11111111111);

          targetObj.position = newPosition;
          target.updateMatrixWorld(true);
          // this.app.transform.mainControls.enabled = false;

          // this.app.transform.mainControls.position.set(...newPosition);
          // this.app.transform.mainControls.updateMatrixWorld(true);
        }
      }
    }
    // const { enabled: enabled1, object } = this.app.transform.mainControls;
    // if (!enabled1 && object && this.isDragging) {
    //   const deltaX = event.clientX - this.startX;
    //   const deltaY = event.clientY - this.startY;
    //   const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    //   if (distance > this.dragThreshold) {
    //     // const results = this.app.raycaster.intersectObjects(event);
    //     const { pointAlignedAxisX, pointAlignedAxisY } = this;
    //     const targetObj = this.app.getObjectById(object.userData.__pId);

    //     this.pointAlignedAxisX.find = false;
    //     this.pointAlignedAxisY.find = false;
    //     let alignedVector3;

    //     for (let i = 0; i < targetObj._draft.points.length; i++) {
    //       this.vertexOnXZPlane.copy(targetObj._draft.points[i].point);
    //       this.vertexOnXZPlane.origin
    //         .copy(this.vertexOnXZPlane)
    //         .applyMatrix4(targetObj._draft.matrixInverse);
    //       this.vertexOnXZPlane._id = targetObj._draft.points[i].id;
    //       for (let j = 0; j < this.groupList.length; j++) {
    //         if (this.groupList[j] === targetObj) continue;
    //         this.groupList[j]._draft.points.forEach(this.checkAndSetAlignedXYPoint.bind(this));
    //       }
    //       alignedVector3 = new Vector3();
    //       // // 尽量让点的坐标精确在毫米
    //       if (pointAlignedAxisX.find) alignedVector3.y = pointAlignedAxisX.point.y;
    //       if (pointAlignedAxisY.find) alignedVector3.x = pointAlignedAxisY.point.x;

    //       alignedVector3.applyMatrix4(targetObj._draft.matrix);
    //     }
    //     const { clientX, clientY } = event;
    //     this.app.input.updatePointer({
    //       clientX,
    //       clientY
    //     });
    //     const position = this.app.raycasterManager.intersectObjects({
    //       clientX,
    //       clientY
    //     })[0]?.position;

    //     // const position = object.position.toArray();
    //     if (this.pointAlignedAxisX.find || this.pointAlignedAxisY.find) {
    //       if (alignedVector3.x) {
    //         position[0] += alignedVector3.x;
    //       }

    //       if (alignedVector3.z) {
    //         position[2] += alignedVector3.z;
    //       }
    //       const point = new Vector3().fromArray(position);
    //       const boxLocal = new Box3();
    //       const _v3 = new Vector3();
    //       object.generateMultipleSelectBoxLocal(object.__children, boxLocal);
    //       const vLocal = boxLocal.getCenter(_v3);
    //       vLocal.y = boxLocal.min.y;
    //       const delta = object.localToWorld(new Vector3().sub(vLocal)).sub(object.position);
    //       const newPosition = point.clone().add(delta).toArray();
    //       // console.log(newPosition, 11111111111);

    //       targetObj.position = newPosition;
    //       object.updateMatrixWorld(true);

    //       this.app.transform.mainControls.position.set(...newPosition);
    //       this.app.transform.mainControls.updateMatrixWorld(true);
    //     }
    //   }
    // }
  }

  onMouseDown() {
    this.isDragging = true;
  }

  onMouseUp() {
    this.app.transform.mainControls.enabled = true;

    this.isDragging = false;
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

      this.app.raycaster.addInclude('industrialModel');
      const results = this.app.raycaster.intersectObjects(event);
      if (results.length) {
        this.setMouseButtons(true);
        this.dragstart = true;
        this.dragging = false;
        this.startX = event.clientX;
        this.startY = event.clientY;
        console.log(results);
        this.update(results[0].object);
        this.startPosition = results[0].position.slice(0);
        this.target.tempPosition = this.target.position.slice(0);
        this.updateHitPlane(results[0]);
      }
    }
  }

  updateHitPlane(result) {
    if (this.target.isForward)
      this.moveReferencePlane.setFromNormalAndCoplanarPoint(
        DirectZ,
        new Vector3().fromArray(result.position)
      );
    else
      this.moveReferencePlane.setFromNormalAndCoplanarPoint(
        ContraryZ,
        new Vector3().fromArray(result.position)
      );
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

  clear() {
    if (this.target) this.target.tempPosition = null;
    this.target = null;

    this.app.raycaster.removeAllInclude();

    this.clearController();
    this.app.industrialRules.reset();
  }

  clearController() {
    this.controller.update();
  }

  onLeftDoubleClick() {
    // // eslint-disable-next-line no-useless-return
    // if (this.app.inputManager.controlActivated) return;
  }

  onRightDoubleClick() {
    this.clear();
  }

  get currRule() {
    return this.app.industrialRules.currRule;
  }

  onPointerHover(event) {
    // 重写
    if (this.target && this.needsIntersect() && this.dragstart) {
      const deltaX = event.clientX - this.startX;
      const deltaY = event.clientY - this.startY;
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (distance > this.dragThreshold) {
        this.target.visible = true;
        let results = [];
        if (
          this.target.moveType === 2 ||
          this.target.moveType === 3 ||
          this.target.moveType === 4 ||
          this.target.moveType === 6 ||
          this.target.moveType === 7
        ) {
          this.app.raycasterManager.setFromCamera(this.app.input.pointers.world);
          const v3 = this.app.raycasterManager.mainRaycaster.ray.intersectPlane(
            this.moveReferencePlane,
            new Vector3()
          );
          if (v3) {
            const _position = this.target.position.slice(0);
            this.target.px = this.target.tempPosition[0] + (v3.x - this.startPosition[0]);
            this.controller.group.visible = true;
            this.controller.updatePosition();

            this.updateRuler(true, _position);
          }
        } else {
          results = this.app.raycaster.intersectObjects(event, this.currRule.hits);
        }

        if (results.length > 0) {
          this.onRender(results[0]);
        }
        this.dragging = true;
      }
    }
  }

  // 贴合到点
  fitToPoint(result, checkRule = true) {
    const { position, normal } = result;
    const { boxLocal } = this.target.node;
    const boxSize = boxLocal.getSize();
    let vLocal;

    const _position = this.target.position.slice(0);

    // 典籍电脑3 离子风扇7 垃圾盒6
    if (
      this.target.moveType === 3 ||
      this.target.moveType === 7 ||
      this.target.moveType === 6 ||
      this.target.moveType === 4
    ) {
      // 典籍电脑避免检测到上下部分
      if (Math.abs(normal[2]) < 0.5) {
        console.warn(`接触面错位！`);
        return false;
      }

      // 典籍电脑避免检测到背部
      if (
        this.target.fitNormal &&
        this.target.fitNormal.dot(new Vector3().fromArray(normal)) < 0.9
      ) {
        console.warn(`接触面错位！`);
        return false;
      }
    }

    // 跨桥 5 wip放置区15
    if (this.target.moveType === 5 || this.target.moveType === 15 || this.target.moveType === 8) {
      if (Math.abs(normal[1]) < 0.5) {
        console.warn(`接触面错位！`);
        return false;
      }
    }

    switch (this.target.moveType) {
      case 2: // 刷枪
        vLocal = boxLocal.getCenter();
        vLocal.y = boxLocal.max.y;
        vLocal.z += 0.03;
        position[1] = result.instanceMesh.geometry.boundingBox.min.y;
        break;
      case 3: // 典籍电脑
        vLocal = boxLocal.getCenter();
        vLocal.z = boxLocal.min.z;
        vLocal.y = boxLocal.min.y + boxSize.y * 0.1;
        if (result.instanceMesh) {
          position[1] = result.instanceMesh.geometry.boundingBox.getCenter(new Vector3()).y;

          // eslint-disable-next-line prefer-destructuring
          this.target.hitY = position[1];
        }

        break;
      case 4: // 电动起来
        vLocal = boxLocal.getCenter();
        vLocal.z = boxLocal.min.z + boxSize.z * 0.2;
        vLocal.y = boxLocal.max.y - boxSize.y * 0.418;
        if (result.instanceMesh) {
          position[1] = result.instanceMesh.geometry.boundingBox.min.y;
        }
        break;
      case 6: // 垃圾盒
        vLocal = boxLocal.getCenter();
        vLocal.z = boxLocal.min.z;
        vLocal.y = boxLocal.max.y;
        if (result.instanceMesh) {
          position[1] = result.instanceMesh.geometry.boundingBox.min.y;
        }
        break;
      case 7: // 离子风扇
        vLocal = boxLocal.getCenter();
        vLocal.z = boxLocal.min.z;
        if (result.instanceMesh) {
          position[1] = result.instanceMesh.geometry.boundingBox.getCenter(new Vector3()).y;
          // eslint-disable-next-line prefer-destructuring
          this.target.hitY = position[1];
        }
        break;
      case 5: // 跨桥
      case 8: // 螺丝盒
      case 13: // ME治具设备
      case 15: // wip放置区
        if (result.instanceMesh) {
          const cenWorld = result.instanceMesh.geometry.boundingBox
            .getCenter(new Vector3())
            .applyMatrix4(result.object.node.proxyGroup.matrixWorld);
          position[2] = cenWorld.z;

          if (this.target.moveType === 8) {
            position[0] = cenWorld.x;
          }

          if (this.target.moveType === 13) {
            vLocal = boxLocal.getCenter();
            vLocal.y = boxLocal.min.y;
            vLocal.z -= boxSize.z * 0.05;
          }

          if (this.target.moveType === 15) {
            position[1] += 0.001;
          }
        }
        break;
      case 11: // 小物料盒
        vLocal = boxLocal.getCenter();
        vLocal.y = boxLocal.min.y - 0.001;
        break;
    }

    this.app.industrialRules.followRotation(this.target, normal);

    this.target.fitToPoint(position, vLocal);

    this.updateRuler(checkRule, _position);

    return true;
  }

  updateRuler(checkRule, _position) {
    this.controller.group.visible = true;
    this.controller.updatePosition();

    if (checkRule) {
      const flag = this.app.industrialRules.checkRules();
      if (!flag || this.intersectsBox()) {
        this.target.position = _position;
        this.controller.updatePosition();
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

  onRender(result) {
    if (this.target.moveType !== 0 || this.moveTypeList[this.target.moveType]?.length < 2) {
      this.fitToPoint(result);
      return;
    }

    this.pointAlignedAxisX.find = false;
    this.pointAlignedAxisY.find = false;
    this.fitToPoint(result);

    const alignedVector3 = this.findAlignedPoint();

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
    const { pointAlignedAxisX, pointAlignedAxisY } = this;

    const list = this.moveTypeList[this.target.moveType];
    for (let i = 0; i < this.target._draft.points.length; i++) {
      this.vertexOnXZPlane.copy(this.target._draft.points[i].point);
      this.vertexOnXZPlane.origin
        .copy(this.vertexOnXZPlane)
        .applyMatrix4(this.target._draft.matrixInverse);
      this.vertexOnXZPlane._id = this.target._draft.points[i].id;
      for (let j = 0; j < list.length; j++) {
        if (list[j] === this.target) continue;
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
  }

  onPointerUp(event) {
    if (!this.enabled || this.app.inputManager.controlActivated || event.button !== 0) return;
    if (this.dragstart) {
      this.setMouseButtons();
      this.dragstart = false;
      this.dragging = false;
      this.startPosition = null;
      this.app.raycaster.addInclude('industrialModel');
      const results = this.app.raycaster.intersectObjects(event);
      this.app.raycaster.removeAllInclude();
      this.app.events.emitClickEvent(results);
      this.app.events.emitPointerEvent(event, undefined, results); // 触发指针事件
      if (this.target && this.target.isIndustrialModel) {
        this.controller.emitTransformEndEvent(this.target);
      }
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

  loadModel({ url, name, moveType, event, id, complete }) {
    this.app.create({
      type: 'industrialModel',
      url,
      id,
      name,
      moveType,
      useInstance: true,
      complete: obj => {
        console.log(obj);
        this.controller.group.visible = false;
        obj.__addScene = false;
        // obj
        this.update(obj);
        console.log(event);
        this.app.inputManager.updatePointer(event);
        const results = this.app.raycaster.intersectObjects(event, this.currRule.hits);

        if (results.length) {
          this.app.industrialRules.updateForward(results[0].position, results[0].object);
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

          this.app.industrialRules.addOnlyType(
            results[0].instanceMesh,
            results[0].object,
            obj,
            moveType,
            results[0].instanceId
          );

          obj.fitNormal = new Vector3().fromArray(results[0].normal);

          this.controller.update(obj);

          // 碰撞后移除
          if (this.intersectsBox()) {
            this.loadError(obj);
            return;
          }
        } else {
          this.loadError(obj);
          if (complete) complete(null);
          return;
        }
        obj.industrialParent = results[0].object;

        if (complete) complete(obj);
      }
    });
  }

  loadError(obj) {
    this.app.remove(obj);
    this.clear();
  }

  // 执行工业规则
  executeIndustrialRules(moveType, addRayCast, addHighLight) {
    this.app.industrialRules.execute(moveType, addRayCast, addHighLight);
  }

  update(object, isShow = true) {
    this.target = object;
    if (!this.moveTypeList[this.target.moveType]) this.moveTypeList[this.target.moveType] = [];

    ObjectUtils.utilsArrayAddNode(this.moveTypeList[this.target.moveType], this.target);

    this.app.raycaster.removeAllInclude();

    this.executeIndustrialRules(this.target.moveType);

    if (isShow) this.controller.attach(object);
  }

  prepare(moveType) {
    this.clear();
    let data;
    let dir;
    switch (Number(moveType)) {
      case 0: // 皮带线侧边桌
        // this.app.renderCamera.activeCamera = '2D';
        data = ObjectUtils.utilsGetFocusDataByObject(
          this.app.objectManger.modelLayer,
          this.app.activeCamera,
          new Vector3(0, 1, 0),
          -0.2,
          this.app.camera.orbit.target
        );
        this.app.camera.position = data.position.toArray();
        break;
      case 1: // 棉签
      case 5: // 跨桥
      case 8: // 螺丝盒
      case 9: // 镊子
      case 13: // ME治具设备
      case 14: // NG螺丝盒
      case 11: // 小物料盒
      case 10: // 物料放置区
      case 15: // wip放置区
        dir =
          this.app.camera.position[2] > 0
            ? new Vector3(0, 0.7071067811865475, 0.7071067811865475)
            : new Vector3(0, 0.7071067811865475, -0.7071067811865475);
        data = ObjectUtils.utilsGetFocusDataByObject(
          this.app.objectManger.modelLayer,
          this.app.activeCamera,
          dir,
          0.5,
          undefined,
          o => !ObjectUtils.utilsFindParent(o, o1 => o1.isIndustrialModelNode)
        );
        this.app.camera.flyTo({
          position: data.position.toArray(),
          target: data.center.toArray(),
          time: 0
        });
        break;
      case 2: // 刷枪
      case 3: // 典籍电脑
      case 4: // 电动起
      case 6: // 垃圾盒
      case 7: // 离子风扇
        dir = this.app.camera.position[2] > 0 ? new Vector3(0, 0, 1) : new Vector3(0, 0, -1);
        data = ObjectUtils.utilsGetFocusDataByObject(
          this.app.objectManger.modelLayer,
          this.app.activeCamera,
          dir.normalize(),
          0.5,
          undefined,
          o => !ObjectUtils.utilsFindParent(o, o1 => o1.isIndustrialModelNode)
        );

        this.app.camera.flyTo({
          position: data.position.toArray(),
          target: data.center.toArray(),
          time: 0
        });

        break;
    }

    this.executeIndustrialRules(moveType, false, true);
  }
}
