import * as THREE from "three";
import Unit from "./Unit";
import Store from "../store";
import ObjectUtils from "../utils/ObjectUtils";

export default class Polygon extends Unit {
  constructor(owner) {
    super(owner, Polygon);
    this.isPolygon = true;
    this.points = [];
    this.edges = [];
    this.holes = [];
    this.uvs = [];

    this._normal = new THREE.Vector3();

    this.matrix = new THREE.Matrix4();
    this.matrixInverse = new THREE.Matrix4();
  }

  reset() {
    this.points = [];
    this.edges = [];
    return this;
  }

  normal() {
    if (this.isBottom) this._normal.copy(this.getOwner().up).negate();
    else if (this.isTop) this._normal.copy(this.getOwner().up);
    else {
      const a0 = new THREE.Vector3().subVectors(
        this.points[1].point,
        this.points[0].point
      );
      const a1 = new THREE.Vector3().subVectors(
        this.points[this.points.length > 3 ? 3 : 2].point,
        this.points[0].point
      );
      this._normal.crossVectors(a0, a1).normalize();
      // if(this.id == 10) this._normal.negate();
    }

    return this._normal.clone();
  }

  computeMatrix() {
    let z = this.normal();
    // 侧面都是顶面的点减去底面的点
    let x = new THREE.Vector3().subVectors(
      this.points[1].point,
      this.points[0].point
    );

    if (x.lengthSq() <= 0) {
      this.matrix.copy(Store.matrix_identity);
      this.matrixInverse.copy(Store.matrix_identity);
      return this.matrix;
    }
    x.normalize();

    let y = z.clone().cross(x);

    //尽量让矩阵的y朝上
    // if(Math.abs(x.y) > Math.abs(y.y)){
    //     let temp = x;
    //     x = y.negate();
    //     y = temp;
    // }
    //
    // //尽量让x朝右
    // if(x.x < 0){
    //     x.negate();
    //     y.negate();
    // }
    // if(this.isTop){
    //     x = new THREE.Vector3(1,0,0);
    //     y = new THREE.Vector3(0,0,-1);
    //     z = new THREE.Vector3(0,1,0);
    // }
    this.matrix.makeBasis(x, y, z).setPosition(this.points[0].point);
    this.matrixInverse.copy(this.matrix).invert();

    return this.matrix;
  }

  triangulate(local) {
    if (this.points.length < 3) return [];

    let i,
      j,
      contour = [],
      holes = [],
      hole,
      points;

    this.computeMatrix(); // 建立矩阵方便外轮廓点和洞轮廓置于同一矩阵下
    // this.dealHolePoints();
    const p = new THREE.Vector3();
    if (local) {
      for (i = this.points.length - 1; i >= 0; i--) {
        p.copy(this.points[i].point).applyMatrix4(this.matrixInverse);
        contour.push(new THREE.Vector2(p.x, p.y));
      }
    } else {
      // 墙体使用收缩的点
      const clipperPoints = [];
      for (i = this.points.length - 1; i >= 0; i--) {
        p.copy(this.points[i].point).applyMatrix4(this.matrixInverse);
        contour.push(new THREE.Vector2(p.x, p.y));
        clipperPoints.push({
          X: p.x,
          Y: p.y,
          Z: p.z,
        });
      }
    }

    // 转成顺时针
    if (!THREE.ShapeUtils.isClockWise(contour)) {
      contour.reverse();
      this.points.reverse();
    }

    const box = new THREE.Box2().setFromPoints(contour);
    const delta = new THREE.Vector2(Store.EPS, Store.EPS);
    box.min.add(delta);
    box.max.sub(delta);

    //计算洞轮廓坐标，与多边形共面（不使用CSG时限制在多边形内部）
    for (i = 0; i < this.holes.length; i++) {
      if (this.holes[i].enable) {
        const holePoints = [];
        hole = [];
        points = [];

        for (j = 0; j < this.holes[i].points.length; j++) {
          this.holes[i].points[j].setPoint(
            this.holes[i].points[j].pointOrigin,
            true
          );
          p.copy(this.holes[i].points[j].point).applyMatrix4(
            this.matrixInverse
          );
          hole.push(new THREE.Vector2(p.x, p.y));

          hole[j].max(box.min).min(box.max); // 洞包围盒不能超过接触面

          p.set(hole[j].x, hole[j].y, 0).applyMatrix4(this.matrix); // ..更新后的孔
          points.push(p.clone());
        }

        if (THREE.ShapeUtils.isClockWise(hole)) {
          points.reverse();
          hole.reverse();
        }

        this.holes[i].setPoints(points);

        holes.push(hole);
      }
    }

    //挖洞三角化一定要 外轮廓顺时针 洞轮廓逆时针
    const triangles = THREE.ShapeUtils.triangulateShape(contour, holes);
    return triangles;
  }

  getPlane(target) {
    target = target || new THREE.Plane();
    target.setFromNormalAndCoplanarPoint(this.normal(), this.points[0].point);
    return target;
  }

  getOffsetPoints(source, delta) {
    const clipperPoints = [];
    for (let i = 0; i < source.length; i++) {
      clipperPoints.push({
        X: source[i].x,
        Y: source[i].y,
      });
    }
    // clipperPoints.reverse();
    let clipperResult = ObjectUtils.utilsClipperOffset(clipperPoints, delta);
    return clipperResult;
  }

  /**
   * 处理相交的洞
   * */
  dealHolePoints() {
    const scope = this;
    const holes = scope.holes;
    if (holes.length < 2) return;
    let mainPaths = [],
      subsetPaths = [];

    mainPaths.push(getClipperPath(holes[0].points));

    for (let i = 1; i < holes.length; i++) {
      subsetPaths.push(getClipperPath(holes[i].points));
    }

    const solution_paths = ObjectUtils.utilsClipper(
      mainPaths,
      subsetPaths,
      ClipperLib.ClipType.ctUnion
    );
    if (!solution_paths.length) return;
    console.log(holes);
    console.log(solution_paths);
    function getClipperPath(points) {
      const arr = [];
      for (let i = 0; i < points.length; i++) {
        const v = points[i].point.applyMatrix4(scope.matrixInverse);
        arr.push({
          X: v.x,
          Y: v.y,
        });
      }
      return arr;
    }
  }
}
