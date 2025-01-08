import * as THREE from "three";
import Draft from "./Draft";
import MatrixUtils from "../utils/MatrixUtils";
import ObjectUtils from "../utils/ObjectUtils";
import Hole from "./Hole";
export default class HoleDraft extends Draft {
  constructor() {
    super(null, HoleDraft);
    this.isHoleDraft = true;
    this.model = 0; // 挖洞
    this.deep = 0; // 挖洞深度
    this.reverse = false; // 是否以草图方向反向来挖
    this.dir = new THREE.Vector3(); // 挖洞相对物体的方向
    // 记录挖洞/槽时生成的物体，以便删除
    this.relateObjects = [];
    // 记录挖洞/槽时在polygon对象上生成的洞，以便删除
    this.relateHoles = [];
    //恢复标记
    this.restoreFlag = false;
  }

  /**
   * 挖洞/槽前的处理, 生成挖洞的面hitPolygons
   * @param target
   * @returns {boolean}
   */
  addHoleBefore(targetDraft) {
    const scope = this;

    if (!scope.points || !scope.points.length) return false;
    // .. == scope.up.applyMatrix4(targetDraft.matrixInverse);
    const matrix = MatrixUtils.matrixMultiply(
      scope.matrix,
      targetDraft.matrixInverse
    );
    const v = new THREE.Vector3();
    matrix.extractBasis(v, v, scope.dir);
    !scope.reverse && scope.dir.negate();

    scope.getShapes();

    const direction = scope.up.clone();
    !scope.reverse && direction.negate();

    const hitPolygons = [];
    targetDraft.target.children.forEach(function (polyMesh) {
      if (polyMesh.isPolygonMesh) {
        const dotValue = polyMesh.polygon._normal.dot(direction);
        if (dotValue > 0.9999) hitPolygons.push(polyMesh.polygon);
        else if (dotValue < -0.9999)
          //优先让同向作为0面
          hitPolygons.unshift(polyMesh.polygon);
      }
    });

    if (hitPolygons.length < 1) return false;

    scope.hitPolygons = hitPolygons; // 接触的前后polygon

    return true;
  }

  /**
   * 给polygon挖洞，生成Hole
   * @param target
   * @param polygonIndex
   * @param mainHole
   * @param points
   */
  addPolygonHole(target, polygonIndex, mainHole, points, isReady = true) {
    const scope = this;
    const polygon = scope.hitPolygons[polygonIndex]; // 对应接触面
    if (!polygon) return;
    const hole = new Hole(target);
    hole.deep = scope.deep;
    hole.dir.copy(scope.dir);
    hole.polygon = polygon;
    hole.isMain = mainHole === undefined;
    polygon.isMain = mainHole === undefined;
    hole.holeDraft = scope; // 对应孔草图
    scope.relateHoles.push(hole);

    polygon.holes.push(hole);

    // mainHole && (mainHole.otherSide = hole);
    if (mainHole) {
      mainHole.otherSide = hole;
      hole.otherSide = mainHole;
    }
    points = points || scope.polygons[0].points;

    let worldPoints = [],
      plane = polygon.getPlane();

    ObjectUtils.utilsParsePoints(points).forEach(function (point) {
      const t = new THREE.Vector3();
      plane.projectPoint(point.point, t);
      worldPoints.push(t);
    });

    hole.setPoints(worldPoints);
    const local = target.board ? true : false;
    polygon.mesh.updateGeometry(local);
    polygon.mesh.position.copy(new THREE.Vector3());
    polygon.mesh.doUpdateMatrix();
    //
    if (mainHole && polygonIndex == scope.hitPolygons.length - 1 && isReady) {
      mainHole.polygon.mesh.updateGeometry(local);
    }

    return hole;
  }

  // 清除草图孔数据
  clearHole() {
    const scope = this;
    scope.reset(); // 初始化
    // 清空上一次孔数据
    scope.relateHoles.forEach(function (hole) {
      const plg = hole.polygon;
      ObjectUtils.utilsArrayRemoveNode(plg.holes, hole);
      // 删除孔边缘面
      if (hole.sideWallMesh) {
        for (let n = 0; n < hole.sideWallMesh.length; n++) {
          hole.sideWallMesh[n].parent &&
            hole.sideWallMesh[n].parent.remove(hole.sideWallMesh[n]);
          hole.sideWallMesh[n].geometry.dispose();
        }
        hole.sideWallMesh = undefined;
      }
    });
    scope.relateHoles = [];
  }
}
