import { Vector3 } from 'three';
import { BaseUtils } from '../../utils';
import { DirectX, DirectY, DirectZ, ContraryX, ContraryY, ContraryZ } from '../../constants';

// const AdsorptionRotate = [
//   'rotation.set(0,0,0)',  // top
//   'rotation.set(0,0,Math.PI)',  // bottom
//   'rotation.set(0,0,Math.PI/2)',  // left
//   'rotation.set(0,0,-Math.PI/2)', // right
//   'rotation.set(Math.PI/2,0,0)', // front
//   'rotation.set(-Math.PI/2,0,0)'  // back
// ];

const AdsorptionRotate = {
  0: 'rotation.set(0,0,0)',  // top
  1: 'rotation.set(0,0,Math.PI)',  // bottom
  2: 'rotation.set(0,0,Math.PI/2)',  // left
  3: 'rotation.set(0,0,-Math.PI/2)', // right
  4: 'rotation.set(Math.PI/2,0,0)', // front
  5: 'rotation.set(-Math.PI/2,0,0)'  // back
};

export const AdsorptionType = {
  0: 'topCenter',
  1: 'bottomCenter',
  2: 'leftCenter',  
  3: 'rightCenter',
  4: 'frontCenter',
  5: 'backCenter',
  6: 'custom'
};

export const AdsorptionDir = [
  DirectY,
  ContraryY,
  ContraryX, 
  DirectX,
  DirectZ,
  ContraryZ
];


export default class AdsorptionSetting {
  constructor(object, owner) {
    this.object = object;
    this.owner = owner;
    object._adsorption = this;

    this.offset = new Vector3();
    this.lastType = -1;

    this.url = null; // 资源路径

    this.autoSyncActive = true;  // 朝向是否自动同步开关
  }

  set type(value) {
    if (!this.object) return;
    if (this._type === value || !BaseUtils.isNumber(value) || value < 0 || value > 6) return;
    const last =  this._type;
    const _value = parseInt(value, 10);
    if (!AdsorptionType[_value]) return;
    this._type = _value;
    // 切换类型同步切换朝向
    if (this.autoSyncActive) {
      this.orientation = _value;
    }
    this.object._arrow.enabled = AdsorptionType[this._type] === AdsorptionType[`6`];
    if (AdsorptionRotate[_value]) {
      // eslint-disable-next-line no-eval
      eval(`this.object.${AdsorptionRotate[_value]}`);
      this.offset = new Vector3();
    } else {
      this.lastType = last;
    }
  }

  get type() {
    return this._type;
  }

  set orientation(value) {
    if (!this.object) return;
    if (this._orientation === value || !BaseUtils.isNumber(value) || value <= 0 || value > 6) return;
    const _value = parseInt(value, 10);
    if (!AdsorptionType[_value]) return;
    this._orientation = _value;
    this.updateOrientation();
  }

  get orientation() {
    return this._orientation;
  }

  updateOffset() {
    // 记录偏移量
    this.offset.copy(this.object.position.clone().sub(this.object._originPosition));
  }

  updateOrientation() {
    if (!this.object?._object?._originSettingObject) return;
    const dir = AdsorptionDir[this._orientation];
    const target = this.object._object._originSettingObject;
    target.lookAt(
      target.position.clone().addScaledVector(dir, 1)
    );
    target.updateMatrixWorld(true);

    this.owner.updateOriginSettingObject(this.object._object);
  }
}
