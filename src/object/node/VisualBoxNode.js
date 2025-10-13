import { MeshStandardMaterial, Mesh, BoxGeometry, Vector3 } from 'three';
import BaseNode from './BaseNode';
import Box3Mixin from '../box/Box3Mixin';

const boxMaterial = new MeshStandardMaterial({ color: 0xc5c5c5, transparent: true, opacity: 0.3 });

export default class VisualBoxNode extends BaseNode {
  static type = 'VisualBox';

  constructor(...args) {
    super(...args);
    this.isVisualBoxNode = true;
  }

  init(params) {
    const box = params.boxLocal;
    const boxLocal = new Box3Mixin(
      new Vector3().fromArray(box.min),
      new Vector3().fromArray(box.max)
    );
    const boxSize = boxLocal.getSize();
    const boxGeometry = new BoxGeometry(boxSize.x, boxSize.y, boxSize.z);
    boxGeometry.translate(0, boxSize.y / 2, 0);
    const mesh = new Mesh(boxGeometry, boxMaterial);
    this.add(mesh);
    this.tempBox = mesh;
  }
}
