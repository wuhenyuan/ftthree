import {
  Vector3,
  Box3,
  PlaneGeometry,
  MeshBasicMaterial,
  Mesh,
  DoubleSide,
  Group,
  TextureLoader,
  RepeatWrapping,
  LineBasicMaterial,
  Line,
  BufferGeometry
} from 'three';
import BaseHelper from './BaseHelper';
import gridPlane from '../assets/texture/网格1.png';

const gridUnit = 0.1;

const _boxLocal = new Box3();

const _boxTemp = new Box3();

export default class BasePlaneProxy extends BaseHelper {
  static type = 'BasePlane';

  constructor(app) {
    super(app);
    this.isBasePlane = true;

    this.gridPlaneObj = {};

    this.referenceLines = [];

    this.collisionStates = new Map();

    this.node = new Group();

    this.lineGroup = new Group();

    this.node.add(this.lineGroup);

    this.greenPlane = this.createGridPlane('green');

    this.greenPlane.visible = false;
  }

  adjustedValue(position) {
    return position.map((val, index) => {
      const value = val === 0 ? 0.01 : val;
      if (index === 1) return val;
      return value >= 0
        ? Math.ceil(value / gridUnit) * gridUnit - 0.05
        : Math.floor(value / gridUnit) * gridUnit + 0.05;
    });
  }

  alignBoundingBoxToGrid(boxLocal) {
    const alignToGrid = (value, isMin) => {
      if (isMin) return Math.floor(value / gridUnit) * gridUnit;

      return Math.ceil(value / gridUnit) * gridUnit;
    };
    const alignedMinPoint = boxLocal.min.toArray().map(value => alignToGrid(value, true));
    const alignedMaxPoint = boxLocal.max.toArray().map(value => alignToGrid(value, false));

    // 确保 boxSize 的 x 和 z 值满足条件
    const adjustSize = (min, max) => {
      for (let i = 0; i < 3; i++) {
        if (Math.round((max[i] - min[i]) * 10) % 2 === 0) {
          // eslint-disable-next-line no-param-reassign
          max[i] += gridUnit / 2;
          // eslint-disable-next-line no-param-reassign
          min[i] -= gridUnit / 2;
        }
      }
    };

    adjustSize(alignedMinPoint, alignedMaxPoint, 0.1);

    // 重新创建调整后的包围盒
    const boundingBox = new Box3(new Vector3(...alignedMinPoint), new Vector3(...alignedMaxPoint));

    // 获取包围盒的尺寸
    const boxSize = new Vector3();
    boundingBox.getSize(boxSize);

    // 获取包围盒的中心
    const boxCenter = new Vector3();
    boundingBox.getCenter(boxCenter);

    return { boundingBox, boxSize, boxCenter };
  }

  createGridPlane(type, object) {
    const boxSize = object
      ? this.alignBoundingBoxToGrid(object.node.boxLocal).boxSize
      : new Vector3(0.1, 0.1, 0.1);

    const position = object ? object.position : [0, 0, 0];

    const planeGeometry = new PlaneGeometry(boxSize.x, boxSize.z);

    const colorBase = {
      green: '#00ff00',
      red: '#ff0000'
    };

    let texture = null;

    texture = new TextureLoader().load(gridPlane);
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(boxSize.x, boxSize.z);

    const planeMaterial = new MeshBasicMaterial({
      color: colorBase[type],
      side: DoubleSide,
      map: texture,
      depthTest: false,
      transparent: true,
      opacity: 0.7
    });

    const plane = new Mesh(planeGeometry, planeMaterial);

    plane.name = `${type}RectPlane`;

    plane.position.set(position[0], 0.0001, position[2]);

    plane.rotation.x = -Math.PI / 2;

    plane.geometry.computeBoundingBox();

    plane.renderOrder = type === 'green' ? 0 : 1;

    // if (!this.isInit) this.app.objectManger.helperLayer.add(this.node);

    this.node.add(plane);

    return plane;
  }

  initRedRectPlane(obj) {
    const plane = this.createGridPlane('red', obj);
    this.gridPlaneObj[obj.id] = plane;
    this.collisionStates.set(obj.id, new Set());
    plane.visible = false;
  }

  handleGridRect(id, position) {
    // 设置平面的位置为包围盒底面中心
    const newPostion = this.adjustedValue(position);

    newPostion[1] = 0.001;

    const targetMesh = this.gridPlaneObj[id];

    targetMesh.position.set(...newPostion);

    this.greenPlane.position.set(...newPostion);

    this.handleCollisionBoxes(id);

    this.greenPlane.visible = !targetMesh.visible;

    this.updateReferenceLines(id);

    return newPostion;
  }

  resizeGreenRect(target) {
    if (!target) return;
    // 计算模型的包围盒

    const { boxSize } = this.alignBoundingBoxToGrid(target.node.boxLocal);

    this.greenPlane.visible = true;

    this.lineGroup.visible = true;

    this.greenPlane.material.map.repeat.set(boxSize.x, boxSize.z);

    this.greenPlane.material.needsUpdate = true;

    const planeGeometry = new PlaneGeometry(boxSize.x, boxSize.z);

    this.greenPlane.geometry.dispose();

    this.greenPlane.geometry = planeGeometry;

    this.greenPlane.position.set(...this.gridPlaneObj[target.id].position.toArray());
  }

  updateReferenceLines(objectId) {
    // Remove existing reference lines
    this.referenceLines.forEach(line => this.lineGroup.remove(line));
    this.referenceLines = [];
    const object = this.gridPlaneObj[objectId];
    const box1 = _boxLocal.setFromObject(object);
    const points1 = [
      new Vector3(box1.min.x, box1.min.y, box1.min.z),
      new Vector3(box1.max.x, box1.min.y, box1.min.z),
      new Vector3(box1.min.x, box1.min.y, box1.max.z),
      new Vector3(box1.max.x, box1.min.y, box1.max.z),
      new Vector3(
        (box1.min.x + box1.max.x) / 2,
        (box1.min.y + box1.max.y) / 2,
        (box1.min.z + box1.max.z) / 2
      )
    ];

    Object.keys(this.gridPlaneObj).forEach(targetId => {
      if (objectId !== targetId) {
        const target = this.gridPlaneObj[targetId];
        const box2 = _boxTemp.setFromObject(target);
        const points2 = [
          new Vector3(box2.min.x, box2.min.y, box2.min.z),
          new Vector3(box2.max.x, box2.min.y, box2.min.z),
          new Vector3(box2.min.x, box2.min.y, box2.max.z),
          new Vector3(box2.max.x, box2.min.y, box2.max.z),
          new Vector3(
            (box2.min.x + box2.max.x) / 2,
            (box2.min.y + box2.max.y) / 2,
            (box2.min.z + box2.max.z) / 2
          )
        ];
        points1.forEach(point1 => {
          points2.forEach(point2 => {
            if (point1.x === point2.x || point1.z === point2.z) {
              const material = new LineBasicMaterial({ color: 0x00ff00 });
              const points = [point1, point2];
              const geometry = new BufferGeometry().setFromPoints(points);
              const line = new Line(geometry, material);
              this.referenceLines.push(line);
              this.lineGroup.add(line);
            }
          });
        });
      }
    });
  }

  checkCollision(id1, id2) {
    const box1 = _boxLocal.setFromObject(this.gridPlaneObj[id1]);
    const box2 = _boxTemp.setFromObject(this.gridPlaneObj[id2]);
    return box1.intersectsBox(box2);
  }

  addStates(source, target) {
    this.collisionStates.get(source).add(target);
  }

  deleteStates(source, target) {
    this.collisionStates.get(source).delete(target);
  }

  checkStates(source) {
    if (this.collisionStates.get(source).size === 0) {
      this.gridPlaneObj[source].visible = false;
    }
  }

  handleExpandingBoxes(object, box3) {
    const tempBox = box3.setFromObject(object);
    const box = tempBox.clone();
    box.expandByVector(new Vector3(-0.05, 0, -0.05));
    return box;
  }

  handleCollisionBoxes(objectId) {
    const object = this.gridPlaneObj[objectId];
    const box1 = this.handleExpandingBoxes(object, _boxLocal);

    Object.keys(this.gridPlaneObj).forEach(targetId => {
      if (objectId !== targetId) {
        const target = this.gridPlaneObj[targetId];
        const box2 = this.handleExpandingBoxes(target, _boxTemp);
        if (box1.intersectsBox(box2)) {
          target.visible = true;
          object.visible = true;
          this.collisionStates.get(targetId).add(objectId);
          this.collisionStates.get(objectId).add(targetId);
        }
        //  else if (this.collisionStates.get(objectId).has(targetId)) {
        //   this.collisionStates.get(targetId).delete(objectId);
        //   this.collisionStates.get(objectId).delete(targetId);
        //   this.checkStates(objectId);
        //   this.checkStates(targetId);
        // }
        // }
        else {
          target.visible = false;
          object.visible = false;
        }
      }
    });
  }
}
