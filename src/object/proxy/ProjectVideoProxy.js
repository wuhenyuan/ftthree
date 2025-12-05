import { Group, PerspectiveCamera, CameraHelper } from 'three';
import BaseProxy from './BaseProxy';
import { BaseUtils, MathTool, ObjectUtils } from '../../utils';
import { _transformEvent } from '../../events';

export default class ProjectVideoProxy extends BaseProxy {
  static type = 'ProjectVideo';

  // static isReady = false; // 加载完成后设置true

  constructor(app, params) {
    super(app, params);
    this.isProjectVideo = true;
    this.bindId(params.id || MathTool.generateUUID()); // 克隆状态下不覆盖id，使用默认id

    this.targets = [];
    this._distance = 100; // 投影距离
    this._focalLength = 50; // 投影焦距
    this._position = [0, 50, 30]; // 投影源位置
    this._rotation = [-80, 0, 0]; // 投影源旋转
    this._url = null; // 视频资源路径
    this.videoTexture = null; // 视频贴图
  }

  get manager() {
    return this.app.projectVideoManager;
  }

  /**
   * 设置/获取模型资源路径
   */
  // set url(value) {
  //   if (!value || !this.node) return;
  //   setTimeout(() => {
  //     this.load(value);
  //   });
  // }
  /**
   * @description 设置视频纹理的 URL。如果值无效或节点不存在，则清理现有纹理资源并刷新管理器；否则异步加载视频。
   * @param {string} value - 视频资源的 URL。
   */
  set url(value) {
    if (!value || !this.node) {
      this.videoTexture?.dispose();
      this.videoTexture = null;
      this._url = '';
      this.manager.update();
      return;
    }
    this._loadUrlAsync(value);
  }

  /**
   * @description 异步加载视频资源。
   * @param {string} value - 视频资源的 URL。
   * @returns {Promise<void>}
   */
  async _loadUrlAsync(value) {
    await this.load(value);
  }

  get url() {
    return this._url;
  }

  // load(value) {
  //   this._url = value;
  //   this.app.loader.load(value).then(t => {
  //     this.videoTexture = t;
  //   });
  // }

  load = async value => {
    this._url = value;
    try {
      this.videoTexture = await this.app.loader.load(value);
      // 视频加载完成后，如果已有投影目标，重新应用投影
      if (this.targets && this.targets.length > 0) {
        // 保存当前 targets 并重新设置，触发完整的投影更新流程
        const currentTargets = [...this.targets];
        this.setTargets(currentTargets);
      }
    } catch (error) {
      console.error('视频加载失败:', error);
    }
  };

  /**
   * 投影数据
   * @param {object} data- 参数列表
   * @param {array} data.position - 投影源位置，不传使用默认值 [0, 50, 30]
   * @param {array} data.rotation - 投影源旋转，不传使用默认值 [-80, 0, 0]
   * @param {number} data.focalLength - 投影源焦距，不传使用默认值50
   * @param {number} data.distance - 投影距离，不传使用默认值100
   * @param {String} data.id - 投影唯一标识
   * @param {array<string|proxy|object3d>} data.targets - 投影目标集合，支持id集，proxy集，object3d集
   * */
  deserialize(data) {
    if (data) {
      this.createNode();
      this.manager.addProject(this);
      super.deserialize(data);
      this.resetProperty('distance', data);
      this.resetProperty('focalLength', data);
      // eslint-disable-next-line no-prototype-builtins
      if (data.hasOwnProperty('helperVisible')) this.helperVisible = data.helperVisible;

      if (data.url) {
        this.url = data.url;
      }

      if (data.targets) {
        console.log('================setTargets==================');
        this.setTargets(data.targets);
      }

      // this.isReady = true;
    }
  }

  removeFromParent() {
    // this.remove();
    super.removeFromParent();
    // this.manager.removeProject(this);
  }

  createNode() {
    const group = new Group();
    const camera = new PerspectiveCamera(25, 1, 0.01, this._distance);
    const helper = new CameraHelper(camera);
    camera.isVideoCamera = true;
    group.add(helper);
    group.add(camera);

    camera.position.set(...this._position);
    camera.rotation.x = -1.3962634015954636;

    this.node = camera;
    this.node.helper = helper;

    // 更新相机辅助线
    this.node.addEventListener(_transformEvent.type, () => {
      helper.update();
    });

    return group;
  }

  /**
   * 设置投影的目标
   * @param {Array<object3d|proxy>|object3d|Proxy|string} object- 需要投影的3d对象
   * */
  setTargets(object) {
    if (!this.node || !Array.isArray(this.targets)) {
      console.error('ProjectVideoProxy is not properly initialized.');
      return;
    }
    this.manager.clear(this);
    let _obj = object;
    if (typeof object === 'string') {
      _obj = this.app.getObjectById(object);
    }
    if (_obj) {
      if (!Array.isArray(object)) _obj = [_obj];
      const targets = [];
      _obj.forEach(el => {
        if (el.isProxy && el.node) {
          ObjectUtils.utilsArrayAddNode(targets, el.node);
        } else if (el.isObject3D) {
          ObjectUtils.utilsArrayAddNode(targets, el);
        } else if (BaseUtils.isString(el)) {
          const obj = this.manager.app.getObjectById(el);
          if (obj) {
            ObjectUtils.utilsArrayAddNode(targets, obj.node);
          }
        }
      });
      this.targets = targets;
      this.manager.changeTarget(this);

      // 如果视频纹理已加载，强制更新投影目标的材质
      if (this.videoTexture) {
        this._forceUpdateTargetMaterials();
      }
    } else {
      this.manager.clear(this);
      this.targets = [];
      this.manager.changeTarget(this);
    }
  }

  /**
   * @description 强制更新投影目标的材质
   * @private
   */
  _forceUpdateTargetMaterials() {
    if (!this.targets || !this.targets.length) return;
    
    // 延迟一帧执行，确保材质更新生效
    requestAnimationFrame(() => {
      // 重新触发材质更新
      this.manager.update();
      
      // 强制所有目标材质重新编译
      this.targets.forEach(target => {
        target.traverse(el => {
          if (el.material && !Array.isArray(el.material)) {
            el.material.needsUpdate = true;
          }
        });
      });
    });
  }

  /**
   * @description 设置目标对象数组
   * @param {any[]} value - 目标对象数组
   */
  set targets(value) {
    // eslint-disable-next-line no-return-assign
    return (this._targets = value);
  }

  get targets() {
    return this._targets;
  }

  /**
   * @description 设置投影距离
   * @param {number|string} value - 相机的最远投影距离
   */
  set distance(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this._distance = value;
      if (this.node) {
        this.node.far = value;
        this.node.updateProjectionMatrix();
        this.node.helper.update();
      }
    }
  }

  get distance() {
    return this._distance;
  }

  /**
   * @description 设置相机焦距
   * @param {number|string} value - 相机的焦距值
   */
  set focalLength(value) {
    if (BaseUtils.isNumber(value) || BaseUtils.isNumberString(value)) {
      this._focalLength = value;
      if (this.node) {
        this.node.setFocalLength(value);
        this.node.helper.update();
      }
    }
  }

  get focalLength() {
    return this._focalLength;
  }

  // set scale(value) {
  //   console.warn('该类型不支持设置缩放！');
  // }

  /**
   * @description 设置对象可见性
   * @param {boolean} value - 是否可见
   */
  set visible(value) {
    super.visible = !!value;
    this.node.parent.visible = !!value;
  }

  get visible() {
    return super.visible;
  }

  /**
   * @description 设置辅助对象是否可见
   * @param {boolean} value - 是否显示辅助对象
   */
  set helperVisible(value) {
    if (!BaseUtils.isBoolean(value) || this._helperVisible === value) return;
    this._helperVisible = !!value;
    this.node.helper.visible = !!value;
  }

  get helperVisible() {
    return this._helperVisible || this.node.helper.visible;
  }

  update(data) {
    if (data) {
      this.resetProperty('position', data);
      this.resetProperty('distance', data);
      this.resetProperty('focalLength', data);
      this.resetProperty('rotation', data);
      this.resetProperty('scale', data);

      this.helperVisible = data.helperVisible;
      if (data.targets) {
        this.setTargets(data.targets);
      }
      this.url = data.url;
    }
  }

  remove() {
    if (this.videoTexture) this.videoTexture.dispose();
    this.videoTexture = null;

    if (this.node) {
      if (this.node.helper.parent) {
        this.node.helper.geometry.dispose();
        this.node.helper.material.dispose();
        this.node.parent.remove(this.node.helper);
        this.node.helper = null;
      }
    }
    this.manager.clear(this);
    this.manager.removeProject(this);
  }
}
