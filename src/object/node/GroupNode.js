import { Group, Vector3, Matrix4 } from 'three';
import NodeMixin from './NodeMixin';
import { MathTool, ObjectUtils } from '../../utils';

const _position = new Vector3();
const _matrix = new Matrix4();

// 打组
class GroupNode extends NodeMixin(Group) {
  static type = 'Group';

  static isReady = false; // 加载完成后设置true

  constructor(args) {
    super(args);
    this.isGroupNode = true;
    this._group = null;

    this._isReady = this.constructor.isReady;

    this.params = args; // 全局参数变化

    this.children = [];

    ObjectUtils.utilsGetBoxLocal(this);
  }

  /**
   * @description 添加子节点
   * @param {*} object
   * @returns
   */
    add(object) {
      if (object.parent && object.parent.isGroupNode) return; // 已经成组的限制再次成组
      if (object.isNode) {
        // object.parent = this; // 修改父节点指向
        this.children.push(object);
        // this.reset();
        object.block_removed_event = true; // 中断删除事件标志
        ObjectUtils.utilsSetBoxLocal(object);
        this.updatePosition();
      }
    }
  
    /**
     * 移除对象拓展版
     *
     * @param {Object3D|Array} object-移除3d对象
     * @param {boolean} force- - true：强制移除（移出场景） false: 仅移除组
     * @param object
     * @param force
     */
    remove(object, force = true) {
      if(!object)return;
      // if (object.isNode || Array.isArray(object)) this.reset();
      let objects = [];
      if (!Array.isArray(object)) {
        objects = [object];
      } else {
        objects = object.slice(0);
      }
  
      // let hasNode = false;
  
      objects.forEach(el => {
        if (force) delete el.block_removed_event;
        if (!el.isNode) return;
        // if (!hasNode) hasNode = true;
        const index = this.children.findIndex(node => node.uuid === object.uuid);
        this.children.splice(index, 1);
        if (!force) {
          this.addFromLastParent(el);
          delete el.block_removed_event; // 移动到组外 需要删除标识
        }
      });
  
  
  
      // if (!hasNode) return;
      // this.updatePosition();
    }
  }

  /**
   * 移除对象拓展版
   *
   * @param {Object3D|Array} object-移除3d对象
   * @param {boolean} force- - true：强制移除（移出场景） false: 仅移除组
   * @param object
   * @param force
   */
  remove(object, force = true) {
    if (!object) return;
    // if (object.isNode || Array.isArray(object)) this.reset();
    let objects = [];
    if (!Array.isArray(object)) {
      objects = [object];
    } else {
      objects = object.slice(0);
    }

    // let hasNode = false;

    objects.forEach(el => {
      if (force) delete el.block_removed_event;
      if (!el.isNode) return;
      // if (!hasNode) hasNode = true;
      const index = this.children.findIndex(node => node.uuid === object.uuid);
      this.children.splice(index, 1);
      if (!force) {
        this.addFromLastParent(el);
        delete el.block_removed_event; // 移动到组外 需要删除标识
      }
    });

    // if (!hasNode) return;
    // this.updatePosition();
  }

  /**
   * @description 对象移除组，加入其它对象中
   * @param {object} object
   */
  addFromLastParent(object) {
    if (object.isModelNode) {
      this.objectManager.modelLayer.add(object);
    } else if (object.isEntityNode) {
      this.objectManager.entityLayer.add(object);
    } else if (object.isIconNode) {
      this.objectManager.iconLayer.add(object);
    }
  }

  /**
   * @description 重置矩阵
   * @param {Array} children
   * @param {boolean} toLocal
   * @param {boolean} updateData
   */
  reset(children = this.children, toLocal = true, updateData = true) {
    this.updateMatrixWorld(true);
    if (!children.length) return;
    children.forEach(el => {
      if (el.isNode) {
        el.applyMatrix4(_matrix.copy(this.matrix));
        if (updateData) this.updateChildData(el);
      }
    });

    if (toLocal) ObjectUtils.utilsToLocal(this);
  }

  /**
   * @param reset
   * @param updateData
   * @description 更新组原点
   */
  updatePosition(reset = false, updateData = true) {
    if (reset) this.reset(undefined, undefined, updateData);
    const boxWorld = ObjectUtils.utilsGetBox(
      this,
      o => {
        return o.isBoxHelper; // 排除包围盒线框
      },
      undefined,
      true
    );
    if (boxWorld.isEmpty()) {
      // 图标组 如果子节点只有一个图标并且图标属于隐藏，包围盒就会为Empty
      _position.set(0, 0, 0);
    } else {
      boxWorld.getCenter(_position);
      _position.y = boxWorld.min.y;
    }

    this.position.copy(_position);
    this.updateMatrixWorld(true);

    if (!this.children.length) return;
    this.children.forEach(el => {
      if (el.isNode) {
        el.applyMatrix4(_matrix.copy(this.matrix).invert());
        if (updateData) this.updateChildData(el);
      }
    });

    this.updateMatrixWorld(true);
  }

  updateChildData(node, callback) {
    if (!node.BIData) return;
    node.updateMatrixWorld(true);
    const options = ObjectUtils.utilsGetTransformByMatrix4(node.matrix);
    options.rotation[0] = MathTool.radianToAngle(options.rotation[0]);
    options.rotation[1] = MathTool.radianToAngle(options.rotation[1]);
    options.rotation[2] = MathTool.radianToAngle(options.rotation[2]);

    callback(node, options);
  }

  set visible(val) {
    this._visible = val;
    this.traverse(el => {
      if (el.isCSS3DObject) {
        el.visible = val;
        // eslint-disable-next-line no-unused-expressions
        el.element && (el.element.style.display = val === true ? '' : 'none');
      }
    });
  }

  get visible() {
    return this._visible;
  }
}

export default GroupNode;
