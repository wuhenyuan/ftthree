import { MathTool } from "../../utils";
import Unit from "./Unit";
// 线
export default class Line extends Unit {
  constructor(owner, p0, p1) {
    super(owner, Line);
    this.p0 = p0;
    this.p1 = p1;
    this.isLine = true;
    this._uuid = MathTool.generateUUID();
  }

  /**
   * 得到线段的另一个端点
   * @param point
   * @returns {*}
   */
  anotherPoint(point) {
    return this.p0 === point ? this.p1 : this.p0;
  }

  //
  closestPointToPoint() {}
}
