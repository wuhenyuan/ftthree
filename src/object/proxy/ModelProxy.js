import EffectProxy from './EffectProxy';
import { StyleMappingType, ProxyMappingType } from '../../enum';
import { ObjectUtils } from '../../utils';
import cloneObject3D from '../../utils/cloneObject3D';

export default class ModelProxy extends EffectProxy {
  static type = 'Model';

  constructor(app, params) {
    super(app, params);
    this.isModelProxy = true;
    this._url = null; // 资源路径
    this._removed = false;
    this._useStyle = true; // 使用样式标识, 只有设置true, getStyle才有效
    this._styleType = StyleMappingType[this.constructor.type]; // 当前样式类型， 需设置useStyle为true

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;
    this.applyUpate();
  }

  /**
   * 设置/获取模型资源路径
   */
  set url(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get url() {
    return this._url;
  }

  set animation(value) {
    this._animation = value;
    this.setAnimationState();
  }

  get animation() {
    return this._animation;
  }

  set isLoop(value) {
    this._isLoop = value;
    this.setAnimationState();
  }

  get isLoop() {
    return this._isLoop;
  }

  /**
   * 设置动画
   */
  setAnimationState() {
    this.node.setAnimationState({
      animation: this.animation,
      isLoop: this.isLoop
    });
  }

  /**
   * 加载资源
   *
   * @param url
   */
  async load(url) {
    this._url = url;

    const { scene, animations } = await this.app.loader.load(url);

    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }

    scene.animations = [];
    const clonedScene = cloneObject3D(scene);
    clonedScene.animations = animations;

    if (this.node.model) {
      ObjectUtils.utilsDisposeMesh(this.node.model);
    }

    this.node.model = clonedScene;
  }

  loadModel() {}

  shouldDeserialize() {
    // return !!entityJson.components.find((c) => c.name === this.componentName);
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
    if (data.url && (data.url !== this.url || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        await this.load(data.url);
        if (node.isReady()) {
          let target;
          this.recursionData(data, async e => {
            if (e === data) {
              // parent
              target = node;
              super.deserialize(e);
              this.animation = data.animation;
              this.isLoop = data.isLoop;
            } else {
              // child
              target = this.objects.getObject3dByName(e.name, node); // 子节点初始化时通过名称查询
              if (!target._hasProxy()) {
                let params;
                if (!e.type || !ProxyMappingType[e.type]) {
                  params = {
                    ...e,
                    type: 'common'
                  };
                } else {
                  params = e;
                }
                this.objects.createObjectFromNode(params, target);
                // childProxy._styleType = StyleMappingType[this.constructor.type]; // 同步材质类型
              }
            }
          });
        }
      }
    }
  }

  removeFromParent() {
    super.removeFromParent(this);
    this.recursionData(this, object => {
      if (object !== this) object.removeFromParent(); // remove child
    });
  }

  /**
   * @description 克隆对象
   * @param source
   * @param {object} params - 参数
   * @param {boolean} params.useInstanced -是否转实例化
   */
  copy(source, params) {
    super.copy(source, params);
    this.deserialize(source);

    // this.objects.addObject(this);
    // console.log(99966);
    return this;
  }

  applyUpate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.app.animationManager.regist(this.animationKey, (delta, time) => {
        this.node.onUpdate(delta, time);
      });
    }
  }
}
