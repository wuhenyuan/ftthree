import { Box3 } from 'three';
import { ObjectUtils } from '../../utils';
// import { _transformEvent } from '../../events';
import GroupNode from './GroupNode';


// const _matrix = new Matrix4();

// eslint-disable-next-line prefer-const
// let _boxLocalI = new Box3();

// 打组
class IndustrialGroupNode extends GroupNode {
  static type = 'IndustrialGroup';

  static isReady = false; // 加载完成后设置true

  constructor(args) {
    super(args);
    this.isIndustrialGroupNode = true;
    this._group = null;

    this._isReady = this.constructor.isReady;

    this.isCompleted = false; // 是否加载完成

    this.__children = [];

    this.isLightweight = false;

    this.boxLocal = new Box3(); // 包围盒

    ObjectUtils.utilsGetBoxLocal(this);

    // this.boundChaneHandler = this.change.bind(this);

    // this.addEventListener(_transformEvent.type, this.boundChaneHandler);
  }

  // change(dispatchEvent = true) {
  //   console.log('diediediediediediediediediediediediediediediediediedie');
  //   this.updateMatrix();
  //   const instances = [];
  //   this.__children.forEach(el => {
  //     if (el.isNode && el.__groupLocalMatrix && el.proxyGroup) {
  //       _matrix.copy(el.__groupLocalMatrix);
  //       // _matrix.decompose(el.proxyGroup.position, el.proxyGroup.quaternion, el.proxyGroup.scale);
  //       // el.proxyGroup.applyMatrix4(this.matrix);
  //       _matrix.decompose(el.proxyGroup.position, el.proxyGroup.quaternion, el.proxyGroup.scale);
  //       el.proxyGroup.applyMatrix4(this.matrix);
  //     } else if (el.isBoxHelper) {
  //       // 只有图标的组
  //       this.generateMultipleSelectBoxLocal(
  //         this.isGroupNode ? this.__children : [this],
  //         _boxLocalI
  //       );
  //       el._helper.setFromBox3(_boxLocalI);
  //     }
  //     if (el.instance) {
  //       el.proxyGroup.updateMatrixWorld(true);
  //       ObjectUtils.utilsArrayAddNode(instances, el.instance);
  //       el.instance.___target = el;
  //     }
  //   });
  //   instances.forEach(el => {
  //     if (el.___target) {
  //       el.___target.updateInstance();
  //       el.___target = undefined;
  //     }
  //     // this.matrix.decompose(el.position, el.quaternion, el.scale);
  //     // el.updateMatrixWorld(true);
  //   });
  //   // app.getObjectById(this.userData.__pId).fitToPoint(this.position.toArray());

  //   if (dispatchEvent) this.dispatchEvent({ type: 'change' });
  // }

  // 内部全部准备就绪=true，否则false
  _isReadyInternal() {
    let isReady = true;
    this.children.forEach(el => {
      if (!el.isReady()) {
        isReady = false;
      }
    });
    if (!this.children.length) isReady = false;
    return isReady && this.isCompleted;
  } 

  setBoxLocal(target, force = true) {
    ObjectUtils.utilsSetBoxLocal(
      target,
      o => {
        return o.isSprite || o.isBoxHelper; // 排除计算的内容
      },
      undefined,
      force
    );
  }

  // 生成多选集的boxlocal
  generateMultipleSelectBoxLocal(objects, boxlocal) {
    boxlocal.makeEmpty();
    objects.forEach(el => {
      if (!el.boxLocal || el.boxLocal.isEmpty()) {
        this.setBoxLocal(el);
      }
      const elBoxLocal = el.boxLocal.clone();
      const matrix = el.proxyGroup ? el.proxyGroup.matrixWorld : el.matrixWorld;
      boxlocal.union(elBoxLocal.applyMatrix4(matrix));
    });
  }
}

export default IndustrialGroupNode;
