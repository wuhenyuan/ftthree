import { AnimationMixer, LoopRepeat, LoopOnce } from 'three';
import BaseNode from './BaseNode';
import { AnimationType } from '../../enum';

export default class ModelNode extends BaseNode {
  static type = 'ModelNode';

  static isReady = false; // 加载完成后设置true

  constructor(...args) {
    super(...args);
    this.isModelNode = true;
    this._model = null;
    this.currentActions = [];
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
  deserialize(data) {
    super.deserialize(data);
  }

  onUpdate(dt) {
    if (this.animationMixer) {
      this.animationMixer.update(dt);
    }
  }

  updateAnimationState() {
    if (this.model.animations.length === 0) {
      return;
    }

    const action = this.animationMixer.clipAction(this.model.animations[0], this.model);
    action.enabled = true;
    action.setLoop(LoopRepeat, Infinity).play();
    // action.play();

    this.currentActions.push(action);
    this.setAnimationState({ animation: false, isLoop: true });
  }

  setAnimationType(target) {
    let type = AnimationType.Joint;
    target.traverse(el => {
      if (
        el.geometry &&
        el.geometry.morphAttributes &&
        Object.keys(el.geometry.morphAttributes).length
      ) {
        type = AnimationType.Morph;
        return;
      }

      if (el.isBone) {
        type = AnimationType.Skin;
      }
    });

    this.animationType = type;
  }

  set model(value) {
    this._model = value;
    const model = value;
    if (model) {
      this.add(model);
      // 默认模型都投射阴影和接受阴影
      this.castShadow = true;
      this.receiveShadow = true;
      this._isReady = true;
      this.waterDirection = null; // 水流动方向

      if (model.animations && model.animations.length > 0) {
        this.setAnimationType(model);
        this.animationMixer = new AnimationMixer(model);
        this.updateAnimationState();
      }
    }
  }

  get model() {
    return this._model;
  }

  setAnimationState(jsonData) {
    if (jsonData.animation) this.playAnimation(jsonData.isLoop);
    else this.stopAnimation();
  }

  stopAnimation() {
    this.currentActions.forEach(el => {
      el.stop();
    });
  }

  /**
   * @description 播放模型内置动画
   * @param {boolean} isLoop - 是否循环
   */
  playAnimation(isLoop = true) {
    const loopMode = isLoop ? LoopRepeat : LoopOnce;
    const loopNum = isLoop ? Infinity : 1;
    this.currentActions.forEach(el => {
      el.reset();
      el.setLoop(loopMode, loopNum).play();
      // el.play();
    });
  }

  /**
   *  设置/获取对象是否投射阴影
   */
  get castShadow() {
    return this._castShadow;
  }

  set castShadow(value) {
    this._castShadow = value;

    if (this.model) {
      this.model.traverse(el => {
        el.castShadow = value;
      });
    }
  }

  /**
   *  设置/获取对象是否接受阴影
   */
  get receiveShadow() {
    return this._receiveShadow;
  }

  set receiveShadow(value) {
    this._receiveShadow = value;

    if (this.model) {
      this.model.traverse(el => {
        el.receiveShadow = value;
      });
    }
  }
}
