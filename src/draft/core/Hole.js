import * as THREE from 'three';
import Unit from "./Unit";
import Point from "./Point";
// 洞
export default class Hole extends Unit {
  constructor(owner) {
    super(owner, Hole);

    this.isHole = true;

    this.points = [];
    this.isMain = true;
    this.enable = true;
    this.deep = 0;

    this.dir = new THREE.Vector3();

    this.polygon = null;
  }

  setPoints(points, origin) {
    if (!points) return;
    for (var i = 0; i < points.length; i++) {
      if (this.points.length - 1 < i) {
        this.points.push(new Point(this.owner, points[i], origin));
      } else {
        this.points[i].setPoint(points[i], origin);
      }
    }
  }
}
