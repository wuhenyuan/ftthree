import {
  PlaneGeometry,
  MeshBasicMaterial,
  DoubleSide,
  Mesh,
  Object3D,
  BoxGeometry,
  Matrix4,
  Box3,
  Vector3,
  Quaternion,
  DynamicDrawUsage,
  InstancedMesh
} from 'three';
import createTween from '../../animation/TweenTool';
import EasingMode from '../../animation/state/ease';
import BaseNode from './BaseNode';

const tempBox = new Box3();

const boxMaterial = new MeshBasicMaterial({ color: 0xc5c5c5 });

export default class TwinRunnerNode extends BaseNode {
  static type = 'TwinRunner';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isTwinRunnerNode = true;
    this._boxInstance = null;
    this._plane = null;
    this._twinId = '';

    this.instanceMatrix = [];

    this.dummy = new Object3D();

    this.boxVisible = false; // 是否显示箱子

    // 参数
    this.planeWidth = 2;
    this.planeHeight = 0.4;
    this.boxSize = 0.1;
    this.distance = 0.05; // 平台间距
    this.duration = 1500; // 平台移动时间
    this.visualMaxCount = 100; // 最大实例数
    this.maxCount = 0;
    this.totalCount = 0; // 当前实例数
    this.pickTime = 0; // 取件次数

    this.outsideHeight = 0.03; // 平台高度
  }

  get isFull() {
    return this.totalCount > this.maxCount;
  }

  get boxCount() {
    return this._boxInstance ? this._boxInstance.count : 0;
  }

  set boxCount(value) {
    if (this._boxInstance) {
      this._boxInstance.count = value;
      this.initBoxPosition();
    }
  }

  get twinId() {
    return this._twinId;
  }

  set twinId(value) {
    this._twinId = value;
  }

  computedWidth() {
    const planeSize = tempBox.setFromObject(this);
    this.boxLocal = planeSize.clone();
    return planeSize.max.x - planeSize.min.x;
  }

  createPlane() {
    const planeGeometry = new PlaneGeometry(this.planeWidth, this.planeHeight);
    const planeMaterial = new MeshBasicMaterial({ color: 0x7caa00, side: DoubleSide });
    this._plane = new Mesh(planeGeometry, planeMaterial);
    this._plane.name = 'TwinRunnerPlane';
    this._plane.position.y = this.outsideHeight;
    this._plane.rotation.x = Math.PI / 2;
    this.add(this._plane);
  }

  updataGemoetry() {
    const oldMesh = this._boxInstance;
    this.remove(oldMesh);
    oldMesh.geometry.dispose();
    this.createBoxInstance();
    // 拷贝旧的矩阵数据
    this._boxInstance.instanceMatrix.copy(oldMesh.instanceMatrix);
    this.initBoxPosition();
  }

  createBoxInstance() {
    const boxGeometry = new BoxGeometry(this.boxSize, this.boxSize, this.boxSize);
    this._boxInstance = new InstancedMesh(boxGeometry, boxMaterial, this.visualMaxCount);
    const scale = this.scale.toArray().slice(0);
    this._boxInstance.scale.set(1 / scale[0], 1 / scale[1], 1 / scale[2]);
    this._boxInstance.instanceMatrix.setUsage(DynamicDrawUsage);
    this._boxInstance.name = 'TwinRunnerBoxInstance';
    this.boxCount = this.maxCount;
    this._boxInstance.visible = this.boxVisible;
    this.add(this._boxInstance);
  }

  initBoxInstance(params) {
    const { maxCount, count, boxVisible, size } = params || this;
    this.maxCount = maxCount || Math.floor(this.computedWidth() / (this.boxSize + this.distance));
    this.totalCount = count || this.maxCount;
    this.boxSize = size * 0.1 || this.boxSize;
    this.boxVisible = boxVisible !== undefined ? boxVisible : true; // 是否显示箱子
    this.createBoxInstance();
    this._isReady = true;
  }

  initBoxPosition() {
    const width = this.computedWidth();
    const spacing = (width - this.boxSize) / (Math.max(1, this.maxCount) - 1);
    const startX = -width / 2 + this.boxSize / 2;

    for (let i = 0; i < this.maxCount; i++) {
      const reversedIndex = this.maxCount - 1 - i;
      const x = startX + reversedIndex * spacing;
      this.instanceMatrix[i] = x;

      // this.instanceMatrix[i] = startX + i * spacing;

      this._boxInstance.setMatrixAt(
        i,
        new Matrix4().makeTranslation(
          this.instanceMatrix[i],
          this.boxSize / 2 + this.outsideHeight,
          0
        )
      );
    }

    this._boxInstance.instanceMatrix.needsUpdate = true;
  }

  async pickOut() {
    const visibleCount = Math.min(this.totalCount, this.maxCount);

    const matrix = new Matrix4();
    const currentPos = new Vector3();

    await new Promise(resolve => {
      for (let i = 0; i < visibleCount; i++) {
        const fromIndex = i + this.pickTime;
        const toIndex = fromIndex - 1 - this.pickTime;
        if (i === 0) {
          // 隐藏多余实例
          this._boxInstance.setMatrixAt(fromIndex, new Matrix4().makeTranslation(0, -9999, 0));
          continue; // 第一个实例不需要移动
        }

        // 获取当前真实位置（当前矩阵位置）
        this._boxInstance.getMatrixAt(fromIndex, matrix);
        currentPos.setFromMatrixPosition(matrix);

        // 目标位置
        const toX = this.instanceMatrix[toIndex];

        // 动画移动
        createTween({ value: currentPos.x }, { value: toX }, this.duration, 0, EasingMode[2])
          .onUpdate(obj => {
            this.dummy.position.set(obj.value, this.boxSize / 2 + this.outsideHeight, 0);
            this.dummy.updateMatrix();
            this._boxInstance.setMatrixAt(fromIndex, this.dummy.matrix);
            this._boxInstance.instanceMatrix.needsUpdate = true;
          })
          .onComplete(() => {
            if (i === visibleCount - 1) {
              if (this.isFull) {
                // 如果实例数已满，则不再更新位置
                this._boxInstance.setMatrixAt(
                  this.maxCount + this.pickTime,
                  new Matrix4().makeTranslation(
                    this.instanceMatrix[visibleCount - 1],
                    this.boxSize / 2 + this.outsideHeight,
                    0
                  )
                );
                this._boxInstance.count++; // 增加一个实例用于取件
                this._boxInstance.instanceMatrix.needsUpdate = true;
              }

              this.totalCount = Math.max(0, this.totalCount - 1);
              this.pickTime++;
              this._boxInstance.instanceMatrix.needsUpdate = true;
              resolve(); // 取件完成后，才可以进行下一次取件
              console.log('取件完成，当前实例数:', this.totalCount);
            }
          })
          .start();
      }
    });

    // 隐藏多余实例
    // for (let i = visibleCount; i < this.maxCount; i++) {
    //   this._boxInstance.setMatrixAt(i, new Matrix4().makeTranslation(0, -9999, 0));
    // }
    // this._boxInstance.count = visibleCount;
    this._boxInstance.instanceMatrix.needsUpdate = true;
  }

  setHidden(i) {
    this._boxInstance.setMatrixAt(i, new Matrix4().makeTranslation(0, -9999, 0));
    this._boxInstance.instanceMatrix.needsUpdate = true;
  }

  getInstanceMartix() {
    const matrix = new Matrix4();
    const position = new Vector3();
    const quaternion = new Quaternion();
    const scale = new Vector3();

    for (let index = 0; index < this.maxCount; index++) {
      this._boxInstance.getMatrixAt(index, matrix);
      matrix.decompose(position, quaternion, scale);

      console.log('位置:', position);
    }
  }

  setMaxCount(count) {
    if (this._boxInstance) {
      this.maxCount = count;
      this.boxCount = count;
    }
  }

  init(params) {
    this.createPlane();
    this.initBoxInstance(params);
  }
}
