/* eslint-disable no-case-declarations */
import {
  Vector3,
  Plane,
  Box3,
  PlaneGeometry,
  MeshBasicMaterial,
  Mesh,
  DoubleSide,
  Group,
  TextureLoader,
  RepeatWrapping,
  LineBasicMaterial,
  Line,
  BufferGeometry
} from 'three';
import InputManager from './InputManager';
import { ObjectUtils } from '../utils';
import { DirectZ, ContraryZ } from '../constants';

export const IndustrialRays = ['rayLeft', 'rayRight', 'rayFront', 'rayBack', 'rayUp', 'rayDown'];
export const IndustrialVals = ['L:', 'R:', 'F:', 'B:', 'U:', 'D:'];

const _boxLocal = new Box3();

const _boxTemp = new Box3();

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

    this.gridPlaneObj = {};

    this.referenceLines = [];

    this.collisionStates = new Map();

    this.planeGroup = new Group();

    this.isInit = false;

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
        default:
          break;
      }
    });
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
        this.updateGreenRectSize();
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
      default:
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

  alignBoundingBoxToGrid(boxLocal, gridUnit = 0.1) {
    const alignToGrid = (value, isMin) => {
      if (isMin) return Math.floor(value / gridUnit) * gridUnit;

      return Math.ceil(value / gridUnit) * gridUnit;
    };
    const alignedMinPoint = boxLocal.min.toArray().map(value => alignToGrid(value, true));
    const alignedMaxPoint = boxLocal.max.toArray().map(value => alignToGrid(value, false));

    // 确保 boxSize 的 x 和 z 值满足条件
    const adjustSize = (min, max) => {
      for (let i = 0; i < 3; i++) {
        if (Math.round((max[i] - min[i]) * 10) % 2 === 0) {
          // eslint-disable-next-line no-param-reassign
          max[i] += gridUnit / 2;
          // eslint-disable-next-line no-param-reassign
          min[i] -= gridUnit / 2;
        }
      }
    };

    adjustSize(alignedMinPoint, alignedMaxPoint, 0.1);

    // 重新创建调整后的包围盒
    const boundingBox = new Box3(new Vector3(...alignedMinPoint), new Vector3(...alignedMaxPoint));

    // 获取包围盒的尺寸
    const boxSize = new Vector3();
    boundingBox.getSize(boxSize);

    // 获取包围盒的中心
    const boxCenter = new Vector3();
    boundingBox.getCenter(boxCenter);

    return { boundingBox, boxSize, boxCenter };
  }

  setActiveCameraType(type) {
    this.activeCameraType = type;
    this.app.renderCamera.activeCamera = type;
    this.app.getObjectById('<<pPlane1>>').node.material.camera = this.app.activeCamera;
    this.app.industrialModelController.ruler.camera = this.app.activeCamera;
  }

  createGridPlane(object, type = 'red') {
    const { boxSize } = this.alignBoundingBoxToGrid(object.node.boxLocal);

    const planeGeometry = new PlaneGeometry(boxSize.x, boxSize.z);

    const colorBase = {
      green: '#00ff00',
      red: '#ff0000'
    };

    let texture = null;

    texture = new TextureLoader().load(
      'http://10.0.3.243:60034/version-test/scene/19235/8228cbac-9799-42cd-9f51-929e67a55a49.png'
    );
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(boxSize.x, boxSize.z);

    const planeMaterial = new MeshBasicMaterial({
      color: colorBase[type],
      side: DoubleSide,
      // map: texture,
      depthTest: false,
      transparent: true,
      opacity: 0.7
    });

    const plane = new Mesh(planeGeometry, planeMaterial);

    plane.name = `${type}RectPlane`;

    plane.position.set(object.position[0], 0.0001, object.position[2]);

    plane.rotation.x = -Math.PI / 2;

    plane.geometry.computeBoundingBox();

    plane.renderOrder = type === 'green' ? 0 : 1;

    if (!this.isInit) this.app.objectManger.helperLayer.add(this.planeGroup);

    this.planeGroup.add(plane);

    return plane;
  }

  updateGreenRectSize() {
    if (!this.target) return;
    // 计算模型的包围盒

    const { plane } = window;

    const { boxSize } = this.alignBoundingBoxToGrid(this.target.node.boxLocal);

    plane.visible = true;

    // plane.material.map.repeat.set(boxSize.x, boxSize.z);

    plane.material.needsUpdate = true;

    const planeGeometry = new PlaneGeometry(boxSize.x, boxSize.z);

    plane.geometry.dispose();

    plane.geometry = planeGeometry;

    plane.position.set(...this.gridPlaneObj[this.target.id].position.toArray());
  }

  updateReferenceLines(objectId) {
    // Remove existing reference lines
    this.referenceLines.forEach(line => this.planeGroup.remove(line));
    this.referenceLines = [];
    const object = this.gridPlaneObj[objectId];
    const box1 = _boxLocal.setFromObject(object);
    const points1 = [
      new Vector3(box1.min.x, box1.min.y, box1.min.z),
      new Vector3(box1.max.x, box1.min.y, box1.min.z),
      new Vector3(box1.min.x, box1.min.y, box1.max.z),
      new Vector3(box1.max.x, box1.min.y, box1.max.z),
      new Vector3(
        (box1.min.x + box1.max.x) / 2,
        (box1.min.y + box1.max.y) / 2,
        (box1.min.z + box1.max.z) / 2
      )
    ];

    Object.keys(this.gridPlaneObj).forEach(targetId => {
      if (objectId !== targetId) {
        const target = this.gridPlaneObj[targetId];
        const box2 = _boxTemp.setFromObject(target);
        const points2 = [
          new Vector3(box2.min.x, box2.min.y, box2.min.z),
          new Vector3(box2.max.x, box2.min.y, box2.min.z),
          new Vector3(box2.min.x, box2.min.y, box2.max.z),
          new Vector3(box2.max.x, box2.min.y, box2.max.z),
          new Vector3(
            (box2.min.x + box2.max.x) / 2,
            (box2.min.y + box2.max.y) / 2,
            (box2.min.z + box2.max.z) / 2
          )
        ];
        points1.forEach(point1 => {
          points2.forEach(point2 => {
            if (point1.x === point2.x || point1.z === point2.z) {
              const material = new LineBasicMaterial({ color: 0x00ff00 });
              const points = [point1, point2];
              const geometry = new BufferGeometry().setFromPoints(points);
              const line = new Line(geometry, material);
              this.referenceLines.push(line);
              this.planeGroup.add(line);
            }
          });
        });
      }
    });
  }

  checkCollision(id1, id2) {
    const box1 = _boxLocal.setFromObject(this.gridPlaneObj[id1]);
    const box2 = _boxTemp.setFromObject(this.gridPlaneObj[id2]);
    return box1.intersectsBox(box2);
  }

  addStates(source, target) {
    this.collisionStates.get(source).add(target);
  }

  deleteStates(source, target) {
    this.collisionStates.get(source).delete(target);
  }

  checkStates(source) {
    if (this.collisionStates.get(source).size === 0) {
      this.gridPlaneObj[source].visible = false;
    }
  }

  handleExpandingBoxes(object, box3) {
    const tempBox = box3.setFromObject(object);
    const box = tempBox.clone();
    box.expandByVector(new Vector3(-0.05, 0, -0.05));
    return box;
  }

  handleCollisionBoxes(objectId) {
    const object = this.gridPlaneObj[objectId];
    const box1 = this.handleExpandingBoxes(object, _boxLocal);

    Object.keys(this.gridPlaneObj).forEach(targetId => {
      if (objectId !== targetId) {
        const target = this.gridPlaneObj[targetId];
        const box2 = this.handleExpandingBoxes(target, _boxTemp);
        if (box1.intersectsBox(box2)) {
          target.visible = true;
          object.visible = true;
          this.collisionStates.get(targetId).add(objectId);
          this.collisionStates.get(objectId).add(targetId);
        }
        //  else if (this.collisionStates.get(objectId).has(targetId)) {
        //   this.collisionStates.get(targetId).delete(objectId);
        //   this.collisionStates.get(objectId).delete(targetId);
        //   this.checkStates(objectId);
        //   this.checkStates(targetId);
        // }
        // }
        else {
          target.visible = false;
          object.visible = false;
        }
      }
    });
  }

  adjustedValue(position, gridUnit = 0.1) {
    return position.map((val, index) => {
      const value = val === 0 ? 0.01 : val;
      if (index === 1) return val;
      return value >= 0
        ? Math.ceil(value / gridUnit) * gridUnit - 0.05
        : Math.floor(value / gridUnit) * gridUnit + 0.05;
    });
  }

  updateGreenRect(position) {
    if (!this.target) return;

    const { plane } = window;

    // 设置平面的位置为包围盒底面中心
    const result = this.adjustedValue(position);

    result[1] = 0.001;

    this.target.fitToPoint(result);

    const targetMesh = this.gridPlaneObj[this.target.id];

    targetMesh.position.set(...result);

    plane.position.set(...result);

    this.handleCollisionBoxes(this.target.id);

    plane.visible = !targetMesh.visible;

    this.updateReferenceLines(this.target.id);

    this.updateRuler(true, result.slice(0));
  }

  onRender(result) {
    if (this.target.moveType === 0) {
      this.updateGreenRect(result.position);
      return;
    }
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

  onPointerMove(event) {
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

  onPointerUp(event) {
    if (!this.enabled || this.app.inputManager.controlActivated || event.button !== 0) return;
    if (this.dragstart) {
      this.setMouseButtons();
      this.dragstart = false;
      this.dragging = false;
      this.startPosition = null;
      this.app.raycaster.addInclude('industrialModel');
      const results = this.app.raycaster.intersectObjects(event);

      this.app.events.emitClickEvent(results);
      this.app.events.emitPointerEvent(event, undefined, results); // 触发指针事件
      if (this.target && this.target.isIndustrialModel) {
        this.controller.emitTransformEndEvent(this.target);
      }
    }
    this.app.raycaster.removeAllInclude();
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
          if (moveType === '0') results[0].position = this.adjustedValue(results[0].position);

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

        if (moveType === '0') {
          const plane = this.createGridPlane(obj);
          this.gridPlaneObj[obj.id] = plane;
          this.collisionStates.set(obj.id, new Set());
          plane.visible = false;
          this.updateGreenRect(results[0].position);
        }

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
      default:
        break;
    }

    this.executeIndustrialRules(moveType, false, true);
  }
}
