/* eslint-disable no-unused-expressions */
import * as THREE from 'three';
import { ObjectUtils } from '../../utils';
import Store from '../store';
import Unit from './Unit';
import Line from './Line';
import Point from './Point';
import Box3Mixin from '../../object/box/Box3Mixin';

const tempbox3 = new Box3Mixin();

// 草图
export default class Draft extends Unit {
  constructor(plane, app) {
    super(null, Draft);

    this.app = app;

    this.name = '草图';

    this.points = [];

    this.lines = [];

    this.polygons = [];

    // 用来挖洞的草图
    this.holeDrafts = [];

    this.plane = plane || 'XZ';

    // 记录使用过的DXSPolygon对象
    this.polygonsRecord = [];

    this.holes = [];
    this.isDraft = true;

    this.position = new THREE.Vector3();
    this.right = new THREE.Vector3(1, 0, 0);
    this.front = new THREE.Vector3(0, 0, -1);
    this.up = new THREE.Vector3(0, 1, 0);

    this.matrix = new THREE.Matrix4();
    this.matrixBorn = new THREE.Matrix4();
    this.matrixInverse = new THREE.Matrix4().copy(this.matrix).invert();

    this.updateMatrix();

    this.delWallDrafts = [];

    ObjectUtils.utilsArrayAddNode(Store.draft, this);
  }

  reset() {
    this.points = [];

    this.lines = [];
  }

  copy() {}

  delShape() {}

  updateMatrix() {
    const plane = new THREE.Plane();
    if (typeof this.plane === 'string') {
      // eslint-disable-next-line default-case
      switch (this.plane) {
        case 'XZ':
          plane.normal = new THREE.Vector3(0, 1, 0);
          break;
        case 'YZ': // diy => -x
          plane.normal = new THREE.Vector3(-1, 0, 0);
          break;
        case 'XY':
          plane.normal = new THREE.Vector3(0, 0, 1);
          break;
      }
    } else if (this.plane.isPolygon) {
      this.plane.getPlane(plane);
      // this.position.copy(this.plane.getBox().getCenter().setX(0).setZ(0));
      // this.doUpdateMatrix();
    } else if (this.plane.isPlane) {
      plane.copy(this.plane);
    }

    const p1 = new THREE.Vector3();
    plane.projectPoint(new THREE.Vector3(0, 1, 0), p1);
    const p2 = new THREE.Vector3();
    plane.coplanarPoint(p2); // 原点

    this.front.copy(p1.clone().sub(p2));

    if (this.front.lengthSq() > 0.001) {
      this.up.copy(plane.normal).normalize(); // Z
      this.right.copy(this.front.clone().cross(this.up).normalize());
    } else {
      // ..XZ
      plane.projectPoint(new THREE.Vector3(1, 0, 0), p1);
      this.right.copy(p1.sub(p2).normalize());
      this.up.copy(plane.normal).normalize(); // Z
      this.front.copy(this.up.clone().cross(this.right).normalize());
    }

    this.matrix.makeBasis(this.right, this.front, this.up).setPosition(this.position);
    this.matrixBorn.copy(this.matrix);
    // this.matrixInverse.getInverse(this.matrix);
    this.matrixInverse.copy(this.matrix).invert();
  }

  setOwner() {
    // const scope = this;
    // scope.owner = node;
  }

  updatePointMesh() {}

  updateShapeMesh() {}

  addLine() {}

  /**
   * 删除线
   *
   * @param line
   */
  deleteLine(line) {
    ObjectUtils.utilsArrayRemoveNode(this.lines, line);
    ObjectUtils.utilsArrayRemoveNode(line.p0.lines, line);
    ObjectUtils.utilsArrayRemoveNode(line.p1.lines, line);

    if (line.wallDraft) {
      this.delWallDrafts.push(line.wallDraft);
    }
  }

  deltetWallDraft() {}

  deletePoint(point, currentDraft) {
    ObjectUtils.utilsArrayRemoveNode(currentDraft.points, point, Point);
    for (let i = 0; i < point.lines.length; i++) {
      currentDraft.deleteLine(point.lines[i]);
    }
  }

  lineExisted(p0, p1, lineList) {
    let lines;
    if (lineList) {
      lines = lineList;
    } else {
      lines = this.lines;
    }
    for (let i = 0, l = lines.length; i < l; i++)
      if ((lines[i].p0 === p0 && lines[i].p1 === p1) || (lines[i].p0 === p1 && lines[i].p1 === p0))
        return lines[i];
    return null;
  }

  linkPoints(noClose, noCheck) {
    this.lines = [];
    const { points } = this;

    if (!noCheck) {
      // 删除重复的点
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++)
          if (ObjectUtils.utilsPointEqualDelta(points[i].point, points[j].point)) {
            points.splice(j, 1);
            j--;
          }
      }
    }
    if (points.length < 2) return;

    if (points.length === 2) {
      this.addLine(new Line(this, points[0], points[1]));
      return;
    }
    for (let i = 0, k = 0, l = points.length; i < l; i++) {
      if (noClose && i + 1 === l) continue;
      k = i + 1;
      k >= l && (k = 0);
      this.addLine(new Line(this, points[i], points[k]));
    }
  }

  update() {}

  theEnd(noCreateRoom, callback) {
    // 结束标识
    this.isEnd = true;
    Store.objWallLines = {};
    this.removeHoverPoint(); // 移除临时添加的hover点
    this.update(noCreateRoom);

    this.deltetWallDraft();
    Store.sidePoints = [];
    Store.step = 0;

    if (callback) callback();
  }

  // 删除没有连接线的点
  delPoint(test) {
    const { points } = this;
    const fn = test;
    const ps = fn(points);
    for (let i = 0; i < ps.length; i++) {
      ObjectUtils.utilsArrayRemoveNode(this.points, ps[i]);
      if (ps[i].mesh) ObjectUtils.utilsDisposeMesh(ps[i].mesh);
    }
  }

  removeHoverPoint() {
    if (this.points.length && this.points[this.points.length - 1].isHover) {
      const delL = this.points[this.points.length - 1].lines[0];
      ObjectUtils.utilsArrayRemoveNode(this.lines, delL);
      ObjectUtils.utilsArrayRemoveNode(this.points, this.points[this.points.length - 1]);
      this.delLine(delL);
    }
  }

  delLine(line) {
    const { points } = this;
    for (let i = 0; i < points.length; i++) {
      if (points[i].lines.indexOf(line)) {
        ObjectUtils.utilsArrayRemoveNode(points[i].lines, line);
      }
    }
  }

  groupLines() {}

  updateSpecialPoints() {
    this.points.forEach(function (p) {
      p.updateSpecial();
    });
  }

  /**
   * 获取草图的闭合形状
   *
   * @returns {boolean}
   */
  getShapes() {}

  polygonFromRecord() {}

  addHole() {}

  setCurrentDraft() {
    // currentDraft = this;
  }

  getPoints(origin) {
    const points = [];
    if (origin) {
      for (let i = 0; i < this.points.length; i++) {
        points.push(this.points[i].pointOrigin.clone());
      }
    } else {
      for (let i = 0; i < this.points.length; i++) {
        points.push(this.points[i].point.clone());
      }
    }
    return points;
  }

  /**
   * 不规则点归左后下
   * */
  resetPosition() {
    const points = this.getPoints();
    tempbox3.setFromPoints(points);
    // XZ
    const min = tempbox3.min.clone().setZ(tempbox3.max.z);
    // eslint-disable-next-line no-restricted-syntax
    for (const p of this.points) {
      p.point.sub(min);
      p.pointOrigin.copy(p.point).applyMatrix4(p.getOwner().matrixInverse);
      p.mesh.position.copy(p.pointOrigin);
      p.mesh.doUpdateMatrix();
    }
  }

  linesWithPoint(point) {
    const { lines } = this;
    const result = [];
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].p0 === point) result.push(lines[i]);
      if (lines[i].p1 === point) result.push(lines[i]);
    }
    return result;
  }

  syncHouseData() {}

  setMaterial(material) {
    this.material = material;
  }
}
