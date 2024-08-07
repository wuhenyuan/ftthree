import { MeshBasicMaterial, LineSegments, BufferGeometry, Vector3 } from 'three';
import BaseHelper from './BaseHelper';

/**
 * @description 十字线辅助工具
 */
export default class CrossCurveHelper extends BaseHelper {
  constructor(app) {
    super(app);
    this._color = 0x00f9e0;
    const geometry = new BufferGeometry();
    const length = 10000.0;
    const points = [
      new Vector3(-length, 0.01 + this.offsetY, 0),
      new Vector3(length, 0.01 + this.offsetY, 0),
      new Vector3(0, 0.01 + this.offsetY, -length),
      new Vector3(0, 0.01 + this.offsetY, length),
      new Vector3(0, -length + this.offsetY, 0),
      new Vector3(0, length + this.offsetY, 0)
    ];
    geometry.setFromPoints(points);
    this.node = new LineSegments(
      geometry,
      new MeshBasicMaterial({
        color: this._color
      })
    );

    this.node.renderOrder = this.rendererOrder;
    this.visible = false;
    this.followMouse = true;
    this._position = [0, 0, 0];
    this.ignoreRaycast = true;
  }
}
