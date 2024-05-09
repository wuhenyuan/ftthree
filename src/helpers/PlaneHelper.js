import { Mesh, PlaneGeometry, MeshBasicMaterial, Vector3 } from 'three';
import Box3Mixin from '../object/box/Box3Mixin';
import { BaseUtils } from '../utils';
import BaseHelper from './BaseHelper';

const _tempBox3 = new Box3Mixin();
const _tempSize = new Vector3();
const _tempCenter = new Vector3();

/**
 * @description 矩形辅助面
 */
export default class PlaneHelper extends BaseHelper {
  constructor() {
    super();
    this._color = 0x00ffe3; // 颜色

    const geometry = new PlaneGeometry(1, 1);
    const material = new MeshBasicMaterial({
      color: this._color,
      depthTest: false,
      depthWrite: false,
      transparent: true
    });
    this.node = new Mesh(geometry, material);

    this.node.geometry.rotateX(-Math.PI / 2);

    this.offsetY = 0.01; // 绘制内容偏移量 避免重叠
    this._size = null;
    this._center = null;
    this.visible = false;
    this.opacity = 0.5; // 透明度
    this._position = [0, 0, 0];
    this.ignoreRaycast = true;
    this._diagonalPonit = [0, 0, 0];
  }

  initPlane(start, end) {
    _tempBox3.setFromPoints([new Vector3().fromArray(start), new Vector3().fromArray(end)]);
    _tempBox3.getSize(_tempSize);
    _tempBox3.getCenter(_tempCenter);
    this.node.scale.set(_tempSize.x, 1, _tempSize.z);
    this.node.position.copy(_tempCenter);
    this.node.position.y = _tempCenter.y + this.offsetY; // 兼容不同高度的平面绘制
    this.position = this.node.position.toArray();
    this.node._size = _tempSize;
    this.node._center = _tempCenter;
  }

  getSizeBox(path) {
    const box = _tempBox3.setFromPoints([
      new Vector3().fromArray(path, 0),
      new Vector3().fromArray(path, 3)
    ]);
    box.getCenter(_tempCenter);
    box.min.sub(_tempCenter);
    box.max.sub(_tempCenter);
    box.getCenter(_tempCenter);

    /*
        0___1___2
     3 /       /4
     5/___6___/7
    * */
    return [
      box.min.x,
      0,
      box.min.z,
      _tempCenter.x,
      0,
      box.min.z,
      box.max.x,
      0,
      box.min.z,

      box.min.x,
      0,
      _tempCenter.z,
      box.max.x,
      0,
      _tempCenter.z,

      box.min.x,
      0,
      box.max.z,
      _tempCenter.x,
      0,
      box.max.z,
      box.max.x,
      0,
      box.max.z
    ];
  }

  getPlanePointsAndCenter(path, jsonData) {
    _tempBox3.setFromPoints([new Vector3().fromArray(path, 0), new Vector3().fromArray(path, 3)]);
    this.updateBox3ByAzimuthMovement(_tempBox3, jsonData);
    _tempBox3.getCenter(_tempCenter);
    return {
      center: _tempCenter.toArray(),
      points: [..._tempBox3.min.toArray(), ..._tempBox3.max.toArray()]
    };
  }

  updateBox3ByAzimuthMovement(box, { pointPostion, index }) {
    const box3 = box;
    const pointIndex = Number(index);
    box3.getCenter(_tempCenter);
    const position = new Vector3(...pointPostion).add(_tempCenter);
    switch (pointIndex) {
      case 0:
        box3.min.x = position.x;
        box3.min.z = position.z;
        break;
      case 1:
        box3.min.z = position.z;
        break;
      case 2:
        box3.max.x = position.x;
        box3.min.z = position.z;
        break;
      case 3:
        box3.min.x = position.x;
        break;
      case 4:
        box3.max.x = position.x;
        break;
      case 5:
        box3.min.x = position.x;
        box3.max.z = position.z;
        break;
      case 6:
        box3.max.z = position.z;
        break;
      case 7:
        box3.max.x = position.x;
        box3.max.z = position.z;
        break;
      default:
        break;
    }

    box3.setFromPoints([box3.min.clone(), box3.max.clone()]);
  }

  /**
   * @description 设置/获取平面的对角点
   * @param {number} value - 半径
   */
  set diagonalPonit(value) {
    if (BaseUtils.isArray(value)) {
      this.node.scale.setScalar(value);
      this._diagonalPonit = value;
    }
  }

  get diagonalPonit() {
    return this._diagonalPonit;
  }
}
