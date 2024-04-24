import { Vector3, Matrix4, Box3 } from 'three';
import { ObjectUtils, MathTool } from '../../utils';
import BaseProxy from './BaseProxy';

const _position = new Vector3();
const _matrix = new Matrix4();

// eslint-disable-next-line no-unused-vars
const _boxLocal = new Box3();

export default class GroupProxy extends BaseProxy {
  static type = 'Group';

  constructor(app, params) {
    super(app, params);
    this.isGroup = true;
    this._removed = false;

    this.rootData = params.rootData;
    if (params.rootData) {
      this.restore();
    }
  }

  restore(children) {
    const _children = children || this.rootData.children;
    if (_children && _children.length) {
      const count = _children.length;   // loading事件等待
      // eslint-disable-next-line no-unused-vars
      let currentCount = 0;
      const nodes = [];
      _children.forEach((el) => {
        const node = this.app.create({ ...el, type: el.type, name: el.name, id: el.id, visible: el.visible });
        currentCount++;
        nodes.push(node);
        if(currentCount === count) {
         this.reset(nodes,false); // 恢复世界矩阵
        }
      });
    }
  }

  /**
   *
   * @param {*} object
   * @returns
   */
  add(object) {
    if (object.parent && object.parent.isGroupNode) return; // 已经成组的限制再次成组
    if (object.isNode) {
      this.reset();
      object.block_removed_event = true; // 中断删除事件标志
    }
    super.add(object);
    if (!object.isNode) return;
    ObjectUtils.utilsSetBoxLocal(object);
    this.updatePosition();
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

    this.children.forEach(el => {
      if (el.isNode) {
        el.applyMatrix4(_matrix.copy(this.matrix).invert());
        if (updateData) this.updateChildData(el);
      }
    });

    this.updateMatrixWorld(true);

    // this.updateBoxHelper();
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
    if (object.isNode || Array.isArray(object)) this.reset();

    let objects = [];
    if (!Array.isArray(object)) {
      objects = [object];
    } else {
      objects = object.slice(0);
    }

    let hasNode = false;
    objects.forEach(el => {
      if (force) delete el.block_removed_event;
      super.remove(el);
      if (!el.isNode) return;
      if (!hasNode) hasNode = true;
      if (!force) {
        this.addFromLastParent(el);
        delete el.block_removed_event; // 移动到组外 需要删除标识
      }
    });

    if (!hasNode) return;
    this.updatePosition();
  }

  reset(children = this.children, toLocal = true, updateData = true) {
    this.node.updateMatrixWorld(true);
    children.forEach(el => {
      if (el.isNode) {
        el.applyMatrix4(_matrix.copy(this.matrix));
        if (updateData) this.updateChildData(el);
      }
    });

    if (toLocal) ObjectUtils.utilsToLocal(this);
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

  /**
   * @description 对象移除组，加入其它对象中
   * @param {object} object
   */
  addFromLastParent(object) {
    this.objectManager.addObject(object);
  }

  // 更新包围盒
  updateBoxHelper(objects) {
    if (!Array.isArray(objects)) {
      // eslint-disable-next-line no-param-reassign
      objects = [objects];
    }
    let target;
    if (objects.length === 1) {
      // eslint-disable-next-line prefer-destructuring
      target = objects[0];
      // eslint-disable-next-line no-useless-return
      if (!target || (target.isModelNode && !target._loadEnd)) return;
      if (target.isLayerNode) {
        // 实例化内容需额外计算包围盒
        if (!target.isGraphElement) {
          _boxLocal.makeEmpty();
          ObjectUtils.utilsToLocal(target);
          target.traverse(el => {
            if (el.isModelNode || el.isProxyGroup || el.isIconNode) {
              if (el.boxLocal) {
                _boxLocal.union(el.boxLocal.clone().applyMatrix4(el.matrixWorld));
              }
            }
          });
          ObjectUtils.utilsToWorld(target);
        } else {
          this.setBoxLocal(target, true);
          _boxLocal.copy(target.boxLocal);
        }
      } else {
        target.traverse(el => {
          if (!el.isMesh && !el.isIconNode && !el.isProxyGroup) {
            delete el.boxLocal;
          }
        }); // 兼容内部发生改变后强制更新

        if ((!target.boxLocal || target.boxLocal.isEmpty()) && !target.isProxyGroup) {
          // 引用模型没有实体不需重新计算
          this.setBoxLocal(target);
        }

        _boxLocal.copy(target.boxLocal);

        if (
          (target.isGroupNode && !target.children.find(el => !el.isIconNode)) ||
          target.isIconNode
        ) {
          // 只有图标的组
          this.generateMultipleSelectBoxLocal(
            target.isGroupNode ? target.children : [target],
            _boxLocal
          );
        }
      }

      this._boxHelper.setFromBox3(_boxLocal);
      // if (target.isModelNode) target.model.add(this._boxHelper); // 兼容设置过原点的模型
      // else {
      target.add(this._boxHelper);
      // }
    } else {
      this.generateMultipleSelectBoxLocal(objects, _boxLocal);
      this._boxHelper.setFromBox3(_boxLocal);

      // scenehelper/
    }
  }

  // 生成多选集的boxlocal
  generateMultipleSelectBoxLocal(objects, boxlocal) {
    boxlocal.makeEmpty();
    objects.forEach(el => {
      if (!el.boxLocal || el.boxLocal.isEmpty()) {
        this.setBoxLocal(el);
      }
      // eslint-disable-next-line camelcase
      const el_box_local = el.boxLocal.clone();
      boxlocal.union(el_box_local.applyMatrix4(el.matrix));
    });
  }

  shouldDeserialize() {}

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    console.log(data);
  }

  /**
   * 反序列化子对象
   *
   * @param children
   * @param complete
   */
  deserializeChildren() {}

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
