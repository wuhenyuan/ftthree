/* eslint-disable no-case-declarations */
import { Vector3, Plane } from 'three';
/* eslint-disable default-case */
import InputManager from './InputManager';
import { ObjectUtils } from '../utils';
import { DirectY } from '../constants';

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

    this.plane = new Plane().set(DirectY, 0);

    // 与鼠标当前位置的X/Y坐标齐平的点
    this.pointAlignedAxisX = { find: false, point: new Vector3() };
    this.pointAlignedAxisY = { find: false, point: new Vector3() };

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
      ObjectUtils.utilsComputeMathTools(_moveTarget, false);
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

  onPointerDown(event) {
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
    }
  }

  clear() {
    if (this.target) {
      this.target.hits = null;
    }
    this.target = null;
    
    this.app.raycaster.removeAllInclude();
    this.controller.update();
  }

  onLeftDoubleClick(event) {
    console.log(event);
    if (this.app.inputManager.controlActivated) return;
    // 重写
    if (event.button === 0) {
      if (this.target) {
        if (!this.target.__addScene) {
          this.target.__addScene = true;
        }
        this.clear();
      } 
      else {
        this.app.raycaster.addInclude('industrialModel');
        const results = this.app.raycaster.intersectObjects(event);
        if (results.length) {
          console.log(results);
          this.update(results[0].object);

          this.target._tempPosition = this.target.position;

        }
      }
    }
  }

  onRightDoubleClick(event) {
    if (!this.target) return;
    console.log('右键双击事件触发', event);
    // 在这里添加你的逻辑
    if (!this.target.__addScene) {
      this.app.remove(this.target);
      this.clear();
    } else if (this.target._tempPosition) {
        this.target.position = this.target._tempPosition;
        this.target._tempPosition = null;
        this.clear();
      }
    
  }

  onPointerHover(event) {
    // 重写
    if (this.target && this.needsIntersect()) {
      this.target.visible = true;
      const results = this.app.raycaster.intersectObjects(event, this.target.hits);
      if (results.length > 0) {
        // console.log(results);

        this.onRender(results[0]);
      }
    }
  }

  fitToPoint(position) {
    this.target.fitToPoint(position);

    this.controller.group.visible = true;
    this.controller.updatePosition();
  }

  onRender(result) {
    if (this.target.moveType !== 0 || this.moveTypeList[this.target.moveType]?.length < 2) {
      this.fitToPoint(result.position);
      return;
    }

    // const { vertexOnXZPlane } = this;

    // vertexOnXZPlane.fromArray(result.position);
    // vertexOnXZPlane.origin = vertexOnXZPlane.clone().sub()

    this.pointAlignedAxisX.find = false;
    this.pointAlignedAxisY.find = false;
    // console.log(result.position[0]);

    window.__ok = false;

    // this.target.updatePoints(new Vector3().fromArray(result.position));
    this.fitToPoint(result.position);

    const alignedVector3 = this.findAlignedPoint();

    const { position } = result;
    // if (alignedVector3.z) {
    //   position[2] = alignedVector3.z;
    // }

    // console.log(position);

    // if (window.__ok && alignedVector3.z) {
    // if (!this.posx) this.posx = result.position[0];
    // if (!this.posy) this.posy = result.position[2];
    if ((this.pointAlignedAxisX.find || this.pointAlignedAxisY.find)) {
      if (alignedVector3.x) {
        // position[0] = alignedVector3.x;
        position[0] += alignedVector3.x;
      } 

      if (alignedVector3.z) {
        // position[2] = alignedVector3.z;
        position[2] += alignedVector3.z;
      } 
      // position = [position[0] + alignedVector3.x, position[1], position[2] + alignedVector3.z];
      this.fitToPoint(position);
    }

    // }
    

    // console.log(this.target.position[2]);

    // this._lastPosition = position.slice(0);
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
      // alignedAxis.point.copy(point.pointOrigin);

      window.__ok = true;

      // eslint-disable-next-line no-param-reassign
      alignedAxis.point[axis] = point.pointOrigin[axis] - this.vertexOnXZPlane.origin[axis];
      // eslint-disable-next-line no-param-reassign
      // alignedAxis.point[axis] = point.pointOrigin[axis];

      // this.vertexOnXZPlane[`offset${axis}`] = point.pointOrigin[axis] - this.vertexOnXZPlane.origin[axis];

      // this.vertexOnXZPlane.copy(vertexOnXZPlane.origin).applyMatrix4(currentDraft.matrix)
      // this.vertexOnXZPlane.origin[axis] = point.pointOrigin[axis];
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
    // console.log(event);
    // if (this.app.inputManager.controlActivated) return;
    // // 重写
    // if (event.button === 0) {
    //   if (this.target) {
    //     if (!this.target.__addScene) {
    //       this.target.__addScene = true;
    //     }
    //     this.clear();
    //   } 
    //   else {
    //     this.app.raycaster.addInclude('industrialModel');
    //     const results = this.app.raycaster.intersectObjects(event);
    //     if (results.length) {
    //       console.log(results);
    //       this.update(results[0].object);

    //       this.target._tempPosition = this.target.position;

    //     }
    //   }
    // }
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

  onDragStart(event) {
    // 重写
    console.log(event);
  }

  onDragOver() {}

  loadModel(url, name, moveType) {
    this.app.create({
      type: 'industrialModel',
      url,
      name,
      moveType,
      // scale: [100, 100, 100],
      useInstance: true,
      complete: obj => {
        console.log(obj);
        obj.visible = false;

        this.controller.group.visible = false;
        obj.__addScene = false;
        // obj
        this.update(obj);
      }
    });
  }

  addRayCastInclude() {
    if (!this.target) return;
    const hits = this.app.industrialRules.rules[this.target.moveType]?.hits || [];
    const hitsObj = [];
    hits.forEach(hit => {
      const obj = this.app.scene.getObjectByName(hit);
      if (obj) {
        this.app.raycaster.addInclude(obj);
      }
      ObjectUtils.utilsArrayAddNode(hitsObj, obj);
    });

    this.target.hits = hitsObj;

    const objs = this.target.node.getRayCastObjects();
    objs.forEach(obj => {
      this.app.raycaster.addInclude(obj);
    });
  }

  update(object) {
    this.target = object;
    if (!this.moveTypeList[this.target.moveType]) this.moveTypeList[this.target.moveType] = [];

    ObjectUtils.utilsArrayAddNode(this.moveTypeList[this.target.moveType], this.target);

    // this.target.followMouse = true;
    this.app.raycaster.removeAllInclude();

    this.controller.attach(object);

    this.addRayCastInclude();

    switch (this.target.moveType) {
      case 0:
        // this.app.renderCamera.activeCamera = '2D';
        const data = ObjectUtils.utilsGetFocusDataByObject(
          this.app.objectManger.modelLayer,
          this.app.activeCamera,
          new Vector3(0, 1, 0),
          -0.2,
          this.app.camera.orbit.target
        );
        // this.app.camera.flyTo({
        //   position: data.position.toArray(),
        //   target: data.center.toArray(),
        //   time: 0
        // });

        this.app.camera.position = data.position.toArray();

        break;
    }
  }
}
