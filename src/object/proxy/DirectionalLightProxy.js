import { DirectionalLightHelper, CameraHelper, Vector3, Quaternion } from 'three';
import LightProxy from './LightProxy';

import { MathTool } from '../../utils';
import CSM from '../../utils/csm/CSM';
import { CSMHelper } from '../../utils/csm/CSMHelper';

export default class DirectionalLightProxy extends LightProxy {
  static type = 'DirectionalLight';

  constructor(app, params) {
    super(app, params);
    this.isDirectionalLight = true;
  }

  set visible(value) {
    super.visible = value;
    if (this.isUseCSM) {
      // eslint-disable-next-line no-unused-expressions
      this.app.csmManager && this.app.csmManager.handleLightShadow(this, value);
    }
  }

  get visible() {
    return super.visible;
  }

  /**
   * @description 设置阴影强度
   * @param {number} value - 阴影强度
   */
  set shadowIntensity(value) {
    this.node.shadow.intensity = value ?? 1;
  }

  get shadowIntensity() {
    return this.node.shadow.intensity;
  }

  handleShadowHelper(type) {
    if (this.isUseCSM) {
      this._handleCSMShadowHelper(type);
    } else {
      this._handleBasicShadowHelper(type);
    }
  }

  _handleBasicShadowHelper(type) {
    if (type === 'add' && !this.shadowHelper) {
      this.shadowHelper = new CameraHelper(this.node.shadow.camera);
      this.objects.lightLayer.add(this.shadowHelper);
      return;
    }
    if (type === 'remove' && this.shadowHelper) {
      this.objects.lightLayer.remove(this.shadowHelper);
      this.shadowHelper.dispose();
      this.shadowHelper = null;
    }
  }

  _handleCSMShadowHelper(type) {
    if (type === 'add' && !this.shadowHelper) {
      // 确保CSM实例存在后再创建Helper
      if (this.csm) {
        this.shadowHelper = new CSMHelper(this.csm);
        this.objects.lightLayer.add(this.shadowHelper);
        // 立即更新Helper
        this.shadowHelper.update();
      } else {
        // 如果CSM还没初始化，延迟创建
        setTimeout(() => {
          if (this.isUseCSM && this.castShadow && !this.shadowHelper && this.csm) {
            this.shadowHelper = new CSMHelper(this.csm);
            this.objects.lightLayer.add(this.shadowHelper);
            this.shadowHelper.update();
          }
        }, 100);
      }
      return;
    }
    if (type === 'remove' && this.shadowHelper) {
      this.objects.lightLayer.remove(this.shadowHelper);
      this.shadowHelper.dispose();
      this.shadowHelper = null;
    }
  }

  /**
   * @description 设置helper
   * @param {boolean} value - 是否启用helper
   */
  set isHelper(value) {
    const boolValue = !!value;
    if (this._isHelper === boolValue) {
      const hasHelpers = !!this.helper || !!this.shadowHelper;
      if ((boolValue && hasHelpers) || (!boolValue && !hasHelpers)) {
        return;
      }
    }

    this._isHelper = boolValue;

    if (boolValue) {
      if (!this.helper) {
        this.helper = new DirectionalLightHelper(this.node, 5);
        // this.node.add(this.helper);
        this.objects.lightLayer.add(this.helper);
      }
      if (this.castShadow) this.handleShadowHelper('add');
    } else {
      if (this.helper) {
        this.objects.lightLayer.remove(this.helper);
        this.helper.dispose();
        this.helper = null;
      }
      this.handleShadowHelper('remove');
    }
  }

  get isHelper() {
    return this._isHelper;
  }

  // 刷新helper
  refreshHelper() {
    if (this.helper || this.shadowHelper) {
      // 先清理所有Helper
      this.isHelper = false;
      this.isHelper = true;
    }
  }

  updateHelper() {
    if (this.helper) {
      this.node.updateMatrixWorld(true);
      if (this.node.target) this.node.target.updateMatrixWorld(true);
      this.helper.update();
    }
    if (this.castShadow && this.shadowHelper) {
      if (this.isUseCSM) {
        // CSM Helper 更新
        this.shadowHelper.update();
      } else {
        this.node.shadow.updateMatrices(this.node);
        this.shadowHelper.camera.updateProjectionMatrix();
        this.shadowHelper.updateMatrixWorld();
        // this._syncDirectionalLight();
        this.shadowHelper.update();
      }
    }
  }

  // _syncDirectionalLight() {
  //   const i = this.node.position.clone();
  //   i.sub(this.node.target.position);
  //   if (this.node.target)this.node.target.position.copy(i);
  //   this.node.position.addVectors(this.node.target.position, i);
  // }

  /**
   * @description 设置光源的位置。
   * @param {THREE.Vector3 | [number, number, number]} value 光源的位置向量或数组。
   */
  set position(value) {
    this._position = value;
    if (this.node) {
      this.node.position.set(...value);
      this.refreshHelper();
    }
  }

  get position() {
    return this._position;
  }

  get target() {
    return [...this.node.target.position];
  }

  /**
   * @description 设置光源目标点的位置。
   * @param {THREE.Vector3 | [number, number, number]} value 目标点的位置向量或数组。
   */
  set target(value) {
    if (Array.isArray(value)) {
      this.node.target.position.set(...value);
      this.node.updateMatrixWorld(true);
      this.node.target.updateMatrixWorld(true);
      this.updateHelper();
    }
  }

  /**
   * @description 设置光源是否投射阴影。
   * @param {boolean} value 是否启用阴影投射。
   */
  set castShadow(value) {
    if (this._castShadow === value) return;
    this._castShadow = value;
    if (this.isUseCSM) {
      this.node.castCascadeShadow = value;
      this.node.castShadow = false;
      this.app.csmManager.handleLightShadow(this, value);
    } else {
      this.node.castShadow = value;
      this.node.castCascadeShadow = false;
    }
    if (this._isHelper) {
      this.handleShadowHelper(value ? 'add' : 'remove');
    } else if (!value) {
      this.handleShadowHelper('remove');
    } else if (this.shadowHelper) {
      this.handleShadowHelper('remove');
    }
  }

  get castShadow() {
    return this._castShadow;
  }

  /**
   * @description 设置阴影贴图的尺寸。
   * @param {[number, number]} value 阴影贴图的宽度和高度。
   */
  set mapSize(value) {
    let size = value ?? [2048, 2048];
    if (this._publishQuality && this._publishQuality.shadow !== 'original') {
      size = this._QualityMap[this._publishQuality.shadow.toLowerCase()];
    }
    this._setMapSize(size[0], size[1]);
  }

  get mapSize() {
    return this.node.shadow.mapSize;
  }

  /**
   * @description 设置阴影相机的近平面和远平面。
   * @param {{ near?: number, far: number }} value 相机的 near 和 far 值。
   */
  set camera(value) {
    this.node.shadow.camera.near = value.near || 1;
    this.node.shadow.camera.far = value.far;
    this.node.shadow.camera.updateProjectionMatrix();
  }

  get camera() {
    return this.node.shadow.camera;
  }

  /**
   * @description 设置阴影偏移值，减少阴影伪影。
   * @param {number} value 偏移值。
   */
  set bias(value) {
    this.node.shadow.bias = value;
  }

  get bias() {
    return this.node.shadow.bias;
  }

  /**
   * @description 设置相机视锥体左侧边界。
   * @param {number} value 左边界值。
   */
  set cameraLeft(value) {
    this.node.shadow.camera.left = value;
  }

  get cameraLeft() {
    return this.node.shadow.camera.left;
  }

  /**
   * @description 设置相机视锥体右侧边界。
   * @param {number} value 右边界值。
   */
  set cameraRight(value) {
    this.node.shadow.camera.right = value;
  }

  get cameraRight() {
    return this.node.shadow.camera.right;
  }

  /**
   * @description 设置相机视锥体上边界。
   * @param {number} value 上边界值。
   */
  set cameraTop(value) {
    this.node.shadow.camera.top = value;
  }

  get cameraTop() {
    return this.node.shadow.camera.top;
  }

  /**
   * @description 设置相机视锥体下边界。
   * @param {number} value 下边界值。
   */
  set cameraBottom(value) {
    this.node.shadow.camera.bottom = value;
  }

  get cameraBottom() {
    return this.node.shadow.camera.bottom;
  }

  /**
   * @description 设置阴影模糊半径。
   * @param {number} value 模糊半径值。
   */
  set radius(value) {
    this.node.shadow.camera.radius = value;
    this.updateHelper();
  }

  get radius() {
    return this.node.shadow.camera.radius;
  }

  // set focus(value) {
  //   this.node.shadow.camera.focus = value;
  // }

  // get focus() {
  //   return this.node.shadow.camera.focus;
  // }

  /**
   * @description 设置阴影相机的视锥体范围（左右上下边界）。
   * @param {number} value 视锥体的范围（scope）。
   */
  set scope(value) {
    this.node.shadow.camera.scope = value;
    this.cameraLeft = -value || -2048;
    this.cameraRight = value || 2048;
    this.cameraTop = value || 2048;
    this.cameraBottom = -value || -2048;
    // this.updateHelper();
    this.refreshHelper();
  }

  get scope() {
    return this.node.shadow.camera.scope;
  }

  /**
   * @description 设置光源与目标点的距离，并根据角度更新位置。
   * @param {number} value 距离值。
   */
  set distance(value) {
    this._distance = value;
    this.position = this.getLightPosition();
  }

  get distance() {
    return this._distance;
  }

  /**
   * @description 设置光源绕 Y 轴的旋转角度，并更新位置。
   * @param {number} value Y 轴旋转角度（弧度）。
   */
  set rotateY(value) {
    this._rotateY = value;
    this.position = this.getLightPosition();
  }

  get rotateY() {
    return this._rotateY;
  }

  /**
   * @description 设置光源绕 X 轴的旋转角度，并更新位置。
   * @param {number} value X 轴旋转角度（弧度）。
   */
  set rotateX(value) {
    this._rotateX = value;
    this.position = this.getLightPosition();
  }

  get rotateX() {
    return this._rotateX;
  }

  get csm() {
    if (!this._csm) {
      this._csm = new CSM({
        light: this.node,
        camera: this.app.activeCamera,
        scene: this.app.scene
      });
      this._csm.shadowFar = this.shadowFar ?? 1000;
      this._csm.lightNear = this.lightNear ?? 1;
      this._csm.lightFar = this.lightFar ?? 10000;
      this._csm._fade = this.fade ?? true;
      this._csm.lightMargin = this.lightMargin ?? 100;
      this._csm.cascades = this.cascades ?? 4;
    }

    return this._csm;
  }

  /**
   * csm属性
   */

  /**
   * @description 设置阴影贴图类型。
   * @param {string} value 'basic' | 'csm'
   */
  set isUseCSM(value) {
    if (this._isUseCSM === value) return;
    this._isUseCSM = !!value;

    if (this._isUseCSM) {
      // 禁用原生shadow系统，启用csm插件
      this.node.castShadow = false;
      this.node.castCascadeShadow = this._castShadow;

      if (this.app.csmManager) {
        this.app.csmManager.addLight(this);
      } else {
        setTimeout(() => {
          if (this.app.csmManager) {
            this.app.csmManager.addLight(this);
          } else {
            console.error('CSMManager长时间未初始化，请检查初始化顺序');
          }
        }, 200);
      }
    } else {
      // 使用默认值
      this.node.castShadow = this._castShadow;
      this.node.castCascadeShadow = false;

      if (this.app.csmManager) {
        this.app.csmManager.removeLight(this);
      } else {
        setTimeout(() => {
          if (this.app.csmManager) {
            this.app.csmManager.removeLight(this);
          }
        }, 200);
      }
    }

    // 切换类型时候也切换helper
    this.refreshHelper();

    // 如果启用CSM且需要shadowHelper，确保正确创建
    if (this._isUseCSM && this.castShadow && this.isHelper && !this.shadowHelper) {
      // 延迟一点确保CSM完全初始化
      setTimeout(() => {
        this.handleShadowHelper('add');
      }, 100);
    }
  }

  get isUseCSM() {
    return !!this._isUseCSM;
  }

  /**
   * @property {boolean} value
   * 是否启用级联层级间过渡
   */
  set fade(value) {
    if (this._fade === value) return;
    this._fade = value;
    if (this._csm) this._csm.fade = value;
  }

  get fade() {
    return this._fade;
  }

  /**
   * @property {number} maxFar
   * 最大视锥深度（通常与相机 far 对应）。用于计算级联层的深度范围。
   */
  set shadowFar(value) {
    if (this._shadowFar === value) return;
    this._shadowFar = value;
    if (this._csm) this._csm.shadowFar = value;
  }

  get shadowFar() {
    return this._shadowFar;
  }

  /**
   * @property {number} lightNear
   * 光源相机的近裁剪面，用于影响阴影贴图中捕获的最小深度。可用于裁剪优化。
   */
  set lightNear(value) {
    if (this._lightNear === value) return;
    this._lightNear = value;
    if (this._csm) this._csm.lightNear = value;
  }

  get lightNear() {
    return this._lightNear;
  }

  /**
   * @property {number} lightFar
   * 光源相机的远裁剪面，用于影响阴影贴图中捕获的最大深度。
   */
  set lightFar(value) {
    if (this._lightFar === value) return;
    this._lightFar = value;
    if (this._csm) this._csm.lightFar = value;
  }

  get lightFar() {
    return this._lightFar;
  }

  /**
   * @property {number} cascades
   * 级联层数，通常为 2~4。层数越高，阴影质量越好但性能开销也越大。
   */
  set cascades(value) {
    if (this._cascades === value) return;
    this._cascades = value;
    if (this._csm) this._csm.cascades = value;
  }

  get cascades() {
    return this._cascades;
  }

  /**
   * @property {number} lightMargin
   * 级联相机边缘的像素数，通常为 100。
   */
  set lightMargin(value) {
    if (this._lightMargin === value) return;
    this._lightMargin = value;
    if (this._csm) this._csm.lightMargin = value;
  }

  get lightMargin() {
    return this._lightMargin;
  }

  /**
   * @property {number} lambda
   * 层级分布参数，控制层与层之间的距离分布。
   * 值域通常在 0~1，越大远处层越密集，越小近处层越密集。
   */
  set lambda(value) {
    if (this._lambda === value) return;
    this._lambda = value;
    if (this._csm) this._csm.lambda = value;
  }

  get lambda() {
    return this._lambda;
  }

  _setMapSize(width, height) {
    this.node.shadow.mapSize.width = width;
    this.node.shadow.mapSize.height = height;
    if (this.node.shadow.map) {
      this.node.shadow.map.dispose();
      this.node.shadow.map = null;
    }
    // 存在就同步更新
    if (this._csm) this._csm.mapSize = [width, height];
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  updateCSM() {
    this.csm.update();
    if (this.shadowHelper) {
      this.shadowHelper.update();
    }
  }

  getLightPosition() {
    const { rotateY, rotateX, distance, target } = this;
    const rRad = MathTool.angleToRadian(rotateY);
    const aRad = MathTool.angleToRadian(rotateX);
    const v = new Vector3(0, 0, 1);
    const tempQua = new Quaternion();
    const targetQua = new Quaternion();
    tempQua.setFromAxisAngle(new Vector3(0, 1, 0), rRad);
    targetQua.multiply(tempQua);
    tempQua.setFromAxisAngle(new Vector3(1, 0, 0), aRad);
    targetQua.multiply(tempQua);
    v.applyQuaternion(targetQua);
    v.normalize();
    const t = new Vector3().set(...target);
    return [...t.add(v.multiplyScalar(distance))];
  }

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    super.deserialize(data);
    // 以下是复原自身特有部分，如果是聚光灯 就类似angle属性的反序列化
    if (this.node) {
      this.node.target.name = 'DirectionalLightTarget';
      const { target } = this.node;
      const params = {
        id: `lightTarget-${data.id}`,
        name: target.name,
        type: 'common',
        isLightTarget: true
      };
      const targetProxy = this.objects.createObjectFromNode(params, target);

      this.objects.lightLayer.add(targetProxy.node);

      this.resetProperty('target', data);
      this.resetProperty('castShadow', data);
      this.resetProperty('mapSize', data);
      this.resetProperty('camera', data);
      this.resetProperty('bias', data);
      this.resetProperty('scope', data);
      this.resetProperty('radius', data);
      this.resetProperty('isHelper', data);
      this.resetProperty('distance', data);
      this.resetProperty('rotateX', data);
      this.resetProperty('rotateY', data);
      this.resetProperty('shadowIntensity', data);

      // csm
      this.resetProperty('isUseCSM', data);
      this.resetProperty('fade', data);
      this.resetProperty('cascades', data);
      this.resetProperty('lambda', data);
      this.resetProperty('lightNear', data);
      this.resetProperty('lightFar', data);
      this.resetProperty('shadowFar', data);
      this.resetProperty('lightMargin', data);
    }
  }
}
