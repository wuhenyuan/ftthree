import { ObjectUtils } from "../../utils";
import Box3Mixin from "../../object/box/Box3Mixin";

export default class Unit {
  constructor(owner, structure) {
    this.id = this.nextId(structure);
    this.owner = owner || this;
  }

  nextId(structure) {
    // eslint-disable-next-line no-param-reassign
    return structure.IDCounter++;
  }

  getOwner() {
    if (this.isDraft || !this.owner) return this;
    return this.owner.getOwner();
  }

  /**
   * 获取包围盒
   *
   * @param local -  是否相对草图坐标系 true | false
   * @param update
   * @returns {*|Box3}
   */
  getBox(local, update) {
    let {points} = this;

    // 如果是草图，获取第一个闭合形状的包围盒
    if (this.isDraft) {
      // eslint-disable-next-line no-unused-expressions
      update && this.getShapes();
      if (this.polygons.length) {
        points = this.polygons[0].points;
        points = ObjectUtils.utilsParsePoints(points);
      }
    }

    const box = new Box3Mixin();

    // eslint-disable-next-line no-use-before-define
    points.forEach(expandDXSPoint);

    /**
     * @param point
     */
    function expandDXSPoint(point) {
      box.expandByPoint(local ? point.pointOrigin : point.point);
    }

    return box;
  }

  setPointsOrigin() {
    // eslint-disable-next-line no-unused-expressions
    this.points &&
      this.points.forEach(function (p) {
        p.setPoint(p.pointOrigin, true);
      });
  }

  // 初始化 全部使用根源点坐标
  resetPoints() {
    if (!this.points) return;
    for (let i = 0; i < this.points.length; i++) {
      this.points[i].setPoint(this.point.point);
    }
  }

  static IDCounter = 0;

  static CasterPixelSquared = 16 * 16;

  static AlignPixelSquared = 15 * 15;
}
