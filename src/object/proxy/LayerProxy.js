import { ObjectUtils, BaseUtils } from '../../utils';
import BaseProxy from './BaseProxy';

export default class LayerProxy extends BaseProxy {
  static type = 'Layer';

  constructor(app, params) {
    super(app, params);
    this.isLayer = true;
    this._removed = false;
    this._visible = null;
  }

  add(object) {

    // super.add(object);
    // if (object.node && this.node) {
    //   this.node.add(object.node);
    //   if (object.isInstanced) {
    //     object.node.updateMatrixWorld(true);

    //     if (object.node.isIndustrialModelNode && object.node.industrialModelMergeEnabled) {
    //       // object.node.updateInstance2();
    //       object.node.setInstance2Matrix(object.node.proxyGroup.instancId, object.node.proxyGroup.matrix);
    //     } else {
    //       object.node.updateInstance();
    //     }
    //   }
    // }  
    const { sceneInitializing } = this.app;
    let objectArray = object;
    if (!BaseUtils.isArray(object)) {
      objectArray = [object];
    }

    for (let i = 0; i < objectArray.length; i++) {
      const obj = objectArray[i];
      super.add(obj);
      
      if (obj.node && this.node) {
        if (this.node.isGroupNode) {
          // group
          this.node.add(obj.node, i === objectArray.length - 1 && !sceneInitializing);
        } else {
          // layer
          this.node.add(obj.node);
        }
        
        if (obj.isInstanced) {
          obj.node.updateMatrixWorld(true);

          if (obj.node.isIndustrialModelNode && obj.node.industrialModelMergeEnabled) {
            // object.node.updateInstance2();
            obj.node.setInstance2Matrix(
              obj.node.proxyGroup.instancId,
              obj.node.proxyGroup.matrix
            );
          } else {
            obj.node.updateInstance();
          }
        }
      }
    }
  }

  set visible(value) {
    if (!BaseUtils.isBoolean(value) || this._visible === value) return;
    super.visible = !!value;
    this.children.forEach(el => {
      el.visible = !!value;
    });
  }

  get visible() {
    return this._visible;
  }

  /**
   *  序列化方法
   */
  serialize() {}

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    this.createNode(data);
    super.deserialize(data);
    const complete = () => {
      if (data.complete) data.complete(this);
    };
    const error = () => {
      if (data.error) data.error(this);
    };
    this.deserializeChildren(data.children, complete, error);
  }

  /**
   * 反序列化子对象
   *
   * @param children - 子节点内容
   * @param complete - 完成触发事件
   * @param error
   */
  async deserializeChildren(children, complete, error) {
    if (!children || !children.length) {
      if (error) {
        error();
      }
      return;
    }

    const count = children.length;
    let currentCount = 0;
    const { sceneInitializing } = this.app;
    let objects = [];
    const _complete = obj => {
      if (obj._signCompleted) return;
      if (!obj._signCompleted) obj._signCompleted = true;
      currentCount++;
      if (!sceneInitializing) {
        if (obj) this.add(obj);
      } else {
        objects.push(obj);
      }

      if (currentCount === count) {
        if (sceneInitializing) {
          this.add(objects);
          objects = [];
        }
        if (complete) complete();
      }
      if ('isCompleted' in this.node) this.node.isCompleted = currentCount === count;
    };

    const _error = obj => {
      currentCount++;
      console.log(
        `Object loading error: objectName: ${obj.name}, objectId: ${obj.id}, objectUrl: ${obj.url}`
      );
      if (currentCount === count) {
        if (error) error();
      }
      if ('isCompleted' in this.node) this.node.isCompleted = currentCount === count;
    };

    // eslint-disable-next-line no-restricted-syntax
    for (const el of children) {
      if (el.isRefMaterial) {
        const { position, rotation, scale, visible } = el;
        if (!el.refId) {
          // eslint-disable-next-line no-await-in-loop
          await new Promise(resolve => resolve(el));
          _complete(el);
          continue;
        }
        const root = this.app.getObjectById(el.refId);
        // eslint-disable-next-line no-await-in-loop
        await new Promise(resolve => {
          const checkReady = () => {
            if (root.isReady) {
              resolve();
            } else {
              setTimeout(checkReady, 50);
            }
          };
          checkReady();
        });
        root.node.refMaterialRoot = true;
        const obj = root.createInstance(undefined, el.id);
        obj.position = position;
        obj.scale = scale;
        obj.rotation = rotation;
        obj.visible = visible;
        // obj.node.proxyGroup.isRefMaterial = true;
        // obj.node.proxyGroup.refMaterial = el.refId;
        // this.add(obj);
        _complete(obj);
      } else {
        this.app.objects.create({
          ...el,
          complete: _complete,
          error: _error,
          parent: this.isGroup ? null : this
        });
      }
    }
  }

  removeFromParent() {
    super.removeFromParent(this);
    ObjectUtils.utilsTraverseData(this, object => {
      if (object !== this) {
        if (this.app.sceneSwitcher?.running && object.isModel && object.node.instance.instanceMatrix) {
           object.node.instance.instanceMatrix = [];
           object.node.instance.instancCount = 0;
        }
        // remove child proxy
        object.removeFromParent();
        // proxy的node的层级关系不一定和proxy对应额外处理
        object.node?.removeFromParent();
      }
    });
  }
}
