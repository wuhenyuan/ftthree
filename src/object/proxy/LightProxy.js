import BaseProxy from './BaseProxy';
import { ObjectUtils } from '../../utils';
export default class LightProxy extends BaseProxy {
  static type = 'Light';

  constructor(app, params) {
    super(app, params);
    this._removed = false;
    // this.color = params.color || '0xffffff';
    // this.intensity = params.intensity || 1;
    // this.distance = 1;
    // this.angle = Math.PI / 3;
    // this.penumbra = 0;
    // this.decay = 1;
    // this.skyColor = null;
    // this.groundColor = null;
    // this.castShadow = false;
    // this.mapSize = [1024, 1024];
    // this.near = 1;
    // this.far = 2000;
    // this.bias = -0.000125;
    // this.radius = 2;
    // this.focus = 1;
  }



  load(value) {
    const light = this.app.lightLoader.load(value);
    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }
     if (this.node.light) {
        ObjectUtils.utilsDisposeMesh(this.node.light);
      }

    this.node.light = light;
  }

  get objects() {
    return this.app.objects;
  }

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
    if (data.lightType && !this.node) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await this.load(data);
        if (node.isReady) {
          let target;
          this.recursionData(data, e => {
            if (e === data) {
              // parent
              target = node;
              super.deserialize(e);
            } else {
              // child
              target = this.objects.getObject3dByName(e.name, node); // 子节点初始化时通过名称查询
              if (!target.hasProxy()) {
                const params = {
                  ...e,
                  type: 'base'
                };
                this.objects.createObjectFromNode(params, target);
              }
            }
          });
        }
      }
    }
  }

  /**
   * 递归数据
   *
   * @param root
   * @param execute
   */
  recursionData(root, execute) {
    let stack = [root];
    let obj;

    while (stack.length) {
      obj = stack.pop();
      if (execute) execute(obj);
    }
  }


}
