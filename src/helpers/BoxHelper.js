import { BoxHelper as BoxHelper2,MeshBasicMaterial} from 'three';
import BaseHelper from './BaseHelper';
import { ObjectUtils } from '../utils';
import { Layers } from '../enum';

export default class BoxHelper extends BaseHelper {
  constructor() {
    super();
    this.node = new BoxHelper2(undefined, 0xffff00);
    ObjectUtils.utilsSetLayers(this.node, Layers.ignoreRaycast);
    this.node.material = new MeshBasicMaterial({
      color: 0xffff00,
      // depthTest: true,
      // depthWrite: false,
      fog: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    this.node.isBoxHelper = true;
    this.ignoreRaycast = true;
    this.node.ignoreOBB = true;
    this.enableSSR = false;
    this.node.ignoreTraverse = true;
  }

  /**
   * 根据包围盒更新线框
   * @param box3 -  THREE.Box3对象
   * @returns {THREE.BoxHelper}
   */
  setFromBox3(box3) {
    if (box3.isEmpty()) return this;
    const { node } = this;
    const { min, max } = box3;

    /*
       5____4
     1/___0/|
     | 6__|_7
     2/___3/

     0: max.x, max.y, max.z
     1: min.x, max.y, max.z
     2: min.x, min.y, max.z
     3: max.x, min.y, max.z
     4: max.x, max.y, min.z
     5: min.x, max.y, min.z
     6: min.x, min.y, min.z
     7: max.x, min.y, min.z
     */

    const { position } = node.geometry.attributes;
    const { array } = position;

    array[0] = max.x;
    array[1] = max.y;
    array[2] = max.z;
    array[3] = min.x;
    array[4] = max.y;
    array[5] = max.z;
    array[6] = min.x;
    array[7] = min.y;
    array[8] = max.z;
    array[9] = max.x;
    array[10] = min.y;
    array[11] = max.z;
    array[12] = max.x;
    array[13] = max.y;
    array[14] = min.z;
    array[15] = min.x;
    array[16] = max.y;
    array[17] = min.z;
    array[18] = min.x;
    array[19] = min.y;
    array[20] = min.z;
    array[21] = max.x;
    array[22] = min.y;
    array[23] = min.z;

    position.needsUpdate = true;

    node.geometry.computeBoundingSphere();

    return this;
  }

  dispose() {
    this.node.geometry.dispose();
    this.node.material.dispose();
  }
}
