import * as THREE from "three";
import Unit from "./Unit";
import { MathTool, ObjectUtils } from "../../utils";

/**
 * 点的特殊属性 圆
 * @type {string[]}
 */
// eslint-disable-next-line no-unused-vars
const pointSpecials = ["circle"];

// 点
export default class Point extends Unit {
  constructor(owner, point, origin, addDraft) {
    super(owner, Point);
    this.point = new THREE.Vector3(); // 世界的点
    this.pointOrigin = new THREE.Vector3(); // 本地坐标系的点
    this.pointUnderDraft = new THREE.Vector3();
    this.isPoint = true;
    if (point) {
      this.setPoint(point, origin);
    }
    this.lines = []; // 使用到该点的线
    this._uuid = MathTool.generateUUID();

    if (addDraft && owner) {
      ObjectUtils.utilsArrayAddNode(owner.points, this);
    }
  }

  setPoint(point, origin, updteMesh) {
    if (origin) {
      this.pointOrigin.copy(point);
      if (this.owner) {
        this.point.copy(point).applyMatrix4(this.owner.matrix);
      }
    } else {
      this.point.copy(point);
      if (this.owner) {
        this.pointOrigin
          .copy(point)
          .applyMatrix4(this.getOwner().matrixInverse);
      }
    }

    if (updteMesh) {
      this.updateMeshPosition();
    }
  }

  // 生成先图标
  updateMeshPosition() {
    // if (this.mesh) {
    //   this.mesh.position.copy(this.point);
    //   this.mesh.doUpdateMatrix();
    // } else {
    //   createPoints(this, walls.pointsGroup);
    // }
  }

  updateSpecial() {
    
  }

  setOldPos(origin) {
    if (origin) {
      this.oldPointOrigin = this.pointOrigin.clone();
    } else {
      this.oldPoint = this.point.clone();
    }
  }

  intersect(mouse) {
    const p = ObjectUtils.utilsWorldToScreenPos(this.owner.app.activeCamera, this.owner.app.inputManager.boundingClientRect, this.point);
    // 鼠标位置与点的距离在一定范围内视为碰撞

    return mouse.distanceToSquared(p) < Unit.CasterPixelSquared;
  }

  beforeAlign(point, currentDraft = this.owner) {
    return point.setZ(0).applyMatrix4(currentDraft.matrix);
  }

  alignX(vertex, offset) {
    let v1;
    let v2;
    if (offset) {
      v1 = this.pointOrigin.clone().add(offset).setX(0);
    } else {
      v1 = this.pointOrigin.clone().setX(0);
    }

    if (offset) {
      v2 = vertex.clone().add(offset).setX(0);
    } else {
      v2 = vertex.clone().setX(0);
    }
    const p1 = ObjectUtils.utilsWorldToScreenPos(
      this.owner.app.activeCamera, 
      this.owner.app.inputManager.boundingClientRect,
      this.beforeAlign(v1)
    );
    const p2 = ObjectUtils.utilsWorldToScreenPos(
      this.owner.app.activeCamera, 
      this.owner.app.inputManager.boundingClientRect,
      this.beforeAlign(v2)
    );

    return p1.distanceToSquared(p2) < Unit.AlignPixelSquared;
  }

  alignY(vertex, offset) {
    let v1;
    let v2;
    if (offset) {
      v1 = this.pointOrigin.clone().add(offset).setY(0);
    } else {
      v1 = this.pointOrigin.clone().setY(0);
    }

    if (offset) {
      v2 = vertex.clone().add(offset).setY(0);
    } else {
      v2 = vertex.clone().setY(0);
    }

    const p1 = ObjectUtils.utilsWorldToScreenPos(
      this.owner.app.activeCamera,
      this.owner.app.inputManager.boundingClientRect,
      this.beforeAlign(v1)
    );
    const p2 = ObjectUtils.utilsWorldToScreenPos(
      this.owner.app.activeCamera,
      this.owner.app.inputManager.boundingClientRect,
      this.beforeAlign(v2)
    );

    return p1.distanceToSquared(p2) < Unit.AlignPixelSquared;
  }

  clone() {
    const newPoint = new Point(this.owner, this.point);
    newPoint.oldPos = this.oldPos;
    return newPoint;
  }

  copy(p) {
    this.point.copy(p.point);
    this.pointOrigin.copy(p.pointOrigin);
    this.pointUnderDraft.copy(p.pointUnderDraft);
  }
}
