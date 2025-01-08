"use strict";
import * as THREE from "three";
import Unit from "./Unit";
import ObjectUtils from "../utils/ObjectUtils";
import Polygon from "./Polygon";
import Point from "./Point";
import Line from "./Line";
export default class Shape extends Unit {
  constructor(owner) {
    super(owner, Shape);
    //拉伸体所有的点
    this.points = [];
    //拉伸体所有的边
    this.edges = [];
    //拉伸体的底面，可能有多个，因为一个草图可能有多个闭合的形状
    this.polygonBottoms = [];
    //拉伸体的顶面，对应与底面
    this.polygonTops = [];
    //拉伸体的侧面
    this.polygonSides = [];

    // 外墙polygon
    this.outerPolygon = null;

    // 内墙polygon数组
    this.innerPolygons = [];

    //所有多边形
    this.polygons = [];

    this.plane = new THREE.Plane();

    //拉伸方向
    this.direction = "Draft";
    //拉伸控制类型 Length(按长度) Point(拉伸到点) Plane(拉伸到面)
    this.controlType = "Length";
    //拉伸控制值，拉伸类型不同，控制值的类型也不同
    this.controlValue = 0.018;

    this.name = "拉伸体" + Shape.IDCounter++;
    this.isShape = true;

    if (owner) {
      owner.shape = this;
    }
  }

  /**
   * 更新拉伸体，草图变了，拉伸体也要跟着变，在不改变原有数据栈的基础上点、边、面多增少减
   *
   */
  update() {
    this.owner.getShapes(); // 生成一块源polygon 六条线 内外边线信息
    if (this.owner.polygons.length == 0) return;

    this.extrudePolygons(this.owner.polygons);
  }

  //把多边形面拉伸成体 world: up point
  extrudePolygons(polygons) {
    this.polygons = [];

    //更新点与模型
    this.resetRemove(this.points);
    this.resetRemove(this.edges);
    this.resetRemove(this.polygonBottoms);
    this.resetRemove(this.polygonTops);
    this.resetRemove(this.polygonSides);

    let i;
    for (i = 0; i < polygons.length; i++) {
      // 创建地面polygon
      this.updatePolygon(this.polygonBottoms, polygons[i]).isBottom = true;
    }
    this.doRemove(this.polygonBottoms);

    // 创建拉伸平面 用于射线检测
    this.dealParam();

    // 根据地面的polygon 生成顶面的polygon
    for (i = 0; i < this.polygonBottoms.length; i++) {
      // ..
      ObjectUtils.utilsCheckPolygon(this.polygonBottoms[i].points); // 将底面的点转成顺时针的点序
      this.updatePolygon(this.polygonTops, this.polygonBottoms[i]).isTop = true;
    }

    this.doRemove(this.polygonTops);
    this.updatePolygonTops();
    this.updateEdgesAndPolygonSides();
    this.doRemove(this.points);
    this.doRemove(this.edges);
    this.doRemove(this.polygonSides);

    //.. 使顶面的点法向朝上
    for (i = 0; i < this.polygonTops.length; i++) {
      this.polygonTops[i].points.reverse();
    }
  }

  /**
   * 更新多边形，拉伸体的底面多边形由草图衍生，顶面多边形由底面多边形衍生
   * @param source
   * @param origin
   * @returns {*}
   */
  updatePolygon(source, origin) {
    let polygon = this.findDrive(source, origin); // 找到旧的衍生点就不需要重新创建
    if (polygon == null) {
      polygon = new Polygon(this);
      polygon.from = origin;
      source.push(polygon);
    }
    polygon.reset();

    const points = ObjectUtils.utilsParsePoints(origin.points, null, -0.001);
    for (let i = 0; i < points.length; i++) {
      polygon.points.push(this.updatePoint(this.points, points[i]));
    }

    this.polygons.push(polygon);

    return polygon;
  }

  updatePoint(source, origin) {
    let point = this.findDrive(source, origin);
    if (point == null) {
      point = new Point(this, origin.point);
      point.from = origin;
      origin.grow = point;
      this.points.push(point);
    } else {
      point.copy(origin);
      point.isArcPoint = origin.isArcPoint;
    }

    return point;
  }

  dealParam() {
    const normal = this.polygonBottoms[0].normal();

    switch (this.controlType) {
      case "Length":
        if (this.controlValue > 50) {
          console.log("so big " + this.controlValue);
          this.controlValue = 50;
        }
        const p = this.owner.up
          .clone()
          .multiplyScalar(this.controlValue)
          .add(this.polygonBottoms[0].points[0].point);
        this.plane.setFromNormalAndCoplanarPoint(normal, p);
        break;
      case "Point":
        this.plane.setFromNormalAndCoplanarPoint(
          normal,
          this.controlValue.point
        );
        break;
      case "Plane":
        if (this.controlValue.isoPolygon) {
          this.controlValue.getPlane(this.plane);
        }
        break;
    }
  }

  /**
   * 更新顶面多边形
   */
  updatePolygonTops() {
    let point = new THREE.Vector3();
    const ray = new THREE.Ray();

    let i, j, m, n;

    for (i = 0, m = this.polygonBottoms.length; i < m; i++) {
      for (j = 0, n = this.polygonBottoms[i].points.length; j < n; j++) {
        ray.set(this.polygonBottoms[i].points[j].point, this.owner.up);
        point = ray.intersectPlane(this.plane, point);
        if (point == null)
          point = this.polygonBottoms[i].points[j].point
            .clone()
            .add(this.owner.up);
        this.polygonTops[i].points[j].setPoint(point);
      }
    }

    this.controlType = "Length";
    this.controlValue = this.polygonBottoms[0].points[0].point
      .clone()
      .sub(this.polygonTops[0].points[0].point)
      .length();
  }

  /**
   * 更新拉伸体的所有边，以及侧面（因为侧面是由底面的边衍生出的，所以要在一起更新）
   */
  updateEdgesAndPolygonSides() {
    let count = 0,
      innerWallSides = [];
    // 清空，避免复用数据错乱
    this.owner.outerPolygon = null;
    this.owner.innerPolygons = [];
    this.outerPolygon = null;
    this.innerPolygons = [];
    for (let k = 0; k < this.polygonBottoms.length; k++) {
      for (
        let i = 0, j = 0, l = this.polygonBottoms[k].points.length;
        i < l;
        i++
      ) {
        j = i + 1;
        j >= l && (j = 0);
        count++;
        const edgeBottom = this.findEdge(
          this.polygonBottoms[k].points[i],
          this.polygonBottoms[k].points[j]
        );
        this.polygonBottoms[k].edges.push(edgeBottom);

        const edgeTop = this.findEdge(
          this.polygonTops[k].points[i],
          this.polygonTops[k].points[j]
        );
        this.polygonTops[k].edges.push(edgeTop);

        const edgeLeft = this.findEdge(
          this.polygonBottoms[k].points[i],
          this.polygonTops[k].points[i]
        );

        const edgeRight = this.findEdge(
          this.polygonBottoms[k].points[j],
          this.polygonTops[k].points[j]
        );

        let polygonSide = this.findDrive(this.polygonSides, edgeBottom);
        if (polygonSide == null) {
          polygonSide = new Polygon(this);
          polygonSide.isSide = true;
          polygonSide.from = edgeBottom;
          this.polygonSides.push(polygonSide);
        }
        polygonSide.reset();

        if (this.owner.isWall) {
          const findEdge = this.owner.lineExisted(
            this.polygonBottoms[k].points[i].from,
            this.polygonBottoms[k].points[j].from
          );
          if (findEdge) {
            polygonSide.isInnerWall = findEdge.isInnerWall;
            polygonSide.isOuterWall = findEdge.isOuterWall;
            if (findEdge.isInnerWall) {
              if (!this.owner.innerPolygons) this.owner.innerPolygons = [];
              ObjectUtils.utilsArrayAddNode(this.owner.innerPolygons, polygonSide);
            }
            if (findEdge.isOuterWall) this.owner.outerPolygon = polygonSide;
            findEdge.polygon = polygonSide;
            polygonSide.line = findEdge;
            polygonSide.lineIndex = this.owner.lines.indexOf(findEdge);
            polygonSide.isInnerWall && innerWallSides.push(polygonSide);
          }
        }

        polygonSide.points.push(this.polygonBottoms[k].points[j]);
        polygonSide.points.push(this.polygonBottoms[k].points[i]);
        polygonSide.points.push(this.polygonTops[k].points[i]);
        polygonSide.points.push(this.polygonTops[k].points[j]);

        polygonSide.edges.push(edgeBottom);
        polygonSide.edges.push(edgeTop);
        polygonSide.edges.push(edgeLeft);
        polygonSide.edges.push(edgeRight);

        this.polygons.push(polygonSide);
        if (polygonSide.isOuterWall) this.outerPolygon = polygonSide;
        if (polygonSide.isInnerWall) {
          ObjectUtils.utilsArrayAddNode(this.innerPolygons, polygonSide);
        }
      }
    }

    if (this.owner.isWall) {
      for (let i = 0; i < innerWallSides.length; i++) {
        const otherSide = this.findOtherSideByLineIndex(
          innerWallSides[i].lineIndex
        );
        if (otherSide) {
          otherSide.otherSide = innerWallSides[i];
          innerWallSides[i].otherSide = otherSide;
        }
      }
    }
  }

  findOtherSideByLineIndex(index) {
    index = index > 3 ? index - 3 : index + 3;

    for (let i = 0; i < this.polygonSides.length; i++) {
      if (this.polygonSides[i].lineIndex === index) return this.polygonSides[i];
    }

    return null;
  }

  /**
   * 根据顶点查找边，不存在才创建新的边
   * @param p0
   * @param p1
   * @returns {*}
   */
  findEdge(p0, p1) {
    for (let i = 0; i < this.edges.length; i++) {
      if (
        (this.edges[i].p0 == p0 && this.edges[i].p1 == p1) ||
        (this.edges[i].p0 == p1 && this.edges[i].p1 == p0)
      ) {
        this.edges[i].shouldRemove = false;
        return this.edges[i];
      }
    }
    const edge = new Line(this, p0, p1);
    this.edges.push(edge);
    return edge;
  }

  resetRemove(array) {
    for (let i = 0; i < array.length; i++) array[i].shouldRemove = true;
  }

  doRemove(array) {
    for (let i = 0; i < array.length; i++) {
      if (array[i].shouldRemove) {
        if (array[i].isPolygon && array[i].mesh) {
          // array[i].mesh.parent.remove(array[i].mesh);
          ObjectUtils.utilsDisposeMesh(array[i].mesh);
        }

        array.splice(i, 1);
        i--;
      }
    }
  }

  /**
   * 找衍生
   * 外形的底面由草图闭合轮廓衍生
   * 外形的顶面由底面衍生
   * 外形的侧面由底面的边衍生
   * @param source 衍生数组
   * @param origin 原始
   * @returns {*}
   */
  findDrive(source, origin) {
    for (let i = 0; i < source.length; i++) {
      if (source[i].from == origin) {
        source[i].shouldRemove = false;
        return source[i];
      }
    }
    return null;
  }
}
