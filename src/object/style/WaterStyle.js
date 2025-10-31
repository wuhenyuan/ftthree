import { PlaneGeometry, Vector3, Sphere, Matrix4 } from 'three';
import { Water } from 'three/examples/jsm/objects/Water';
import MaterialStyle from './MaterialStyle';
import { BaseUtils, ObjectUtils } from '../../utils';
import { WrapMapping, Layers } from '../../enum';
// eslint-disable-next-line import/no-unresolved
import baseMap from '../../assets/texture/waterNormals.jpg';

const _sphere = new Sphere();
const _matrix4 = new Matrix4();

export default class WaterStyle extends MaterialStyle {
  static type = 'Water'; // 样式类型

  constructor(object) {
    super(object);

    this.content = [];

    this._waterColor = null; // 水颜色
    this._sunColor = null; // 太阳颜色
    this._alpha = null; // 水面透明度
    this._distortionScale = null; // 波浪强度
    this._size = null; // 波浪密度
    this._direction = 1; // 流向 1正向 -1反向
    this._flowSpeed = 60;

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;

    this.applyUpdate();
    this.entering = false;
  }

  // 材质转换
  materialConvert(
    target,
    params = {
      texture: 512, // 反射分辨率
      alpha: 1.0, // 透明度
      sunColor: 0xfffbf5, // 太阳光颜色
      waterColor: 0x2294ff, // 水面颜色
      distortionScale: 2, // 波浪深度
      size: 1, // 波浪密度
      sunDirection: [0.8, 0.8, 0.8]
    }
  ) {
    const _water = target._water || this.node._water;
    if (!_water) {
      const {
        texture, // 反射分辨率
        alpha, // 透明度
        sunColor, // 太阳光颜色
        waterColor, // 水面颜色
        distortionScale, // 波浪深度
        size, // 波浪密度
        // direction,
        sunDirection
      } = params;

      const geometry = new PlaneGeometry(0.001, 0.001);
      const sundirection = new Vector3(...sunDirection);
      const water = new Water(geometry, {
        textureWidth: texture || 1024,
        textureHeight: texture || 1024,
        waterNormals: null,
        sunDirection: sundirection || new Vector3(0.8, 0.8, 0.8),
        sunColor: sunColor || 0xfffbf5,
        waterColor: waterColor || 0x0051b6,
        distortionScale: distortionScale || 2,
        // side: DoubleSide,
        fog: true
      });

      water.ignoreTraverse = true;

      this.object.app.loader.load(baseMap).then(t => {
        // eslint-disable-next-line no-param-reassign
        t.wrapS = WrapMapping.repeat;
        // eslint-disable-next-line no-param-reassign
        t.wrapT = WrapMapping.repeat;
        water.material.uniforms.normalSampler.value = t;
      });

      water.shouldRender = () => {
        return this.shouldRenderMirror(water);
      };

      water.rotation.x = -Math.PI / 2;
      water.name = 'water';

      const { material } = water;
      material.uniforms.alpha.value = alpha || 0.9;
      material.transparent = material.uniforms.alpha.value < 1.0;
      material.uniforms.size.value = size || 0.1;
      // clipping
      material.clipping = true;
      material.onBeforeCompile = shader => {
        shader.vertexShader = shader.vertexShader.replace(
          '#include <logdepthbuf_pars_vertex>',
          `
            #include <logdepthbuf_pars_vertex>
            #include <clipping_planes_pars_vertex>
          `
        );
        shader.vertexShader = shader.vertexShader.replace(
          '#include <logdepthbuf_vertex>',
          `
            #include <logdepthbuf_vertex>
            #include <clipping_planes_vertex>
          `
        );

        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <logdepthbuf_pars_fragment>',
          `
            #include <logdepthbuf_pars_fragment>
            #include <clipping_planes_pars_fragment>
          `
        );
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <logdepthbuf_fragment>',
          `
            #include <clipping_planes_fragment>
            #include <logdepthbuf_fragment>
          `
        );
      };
      water.geometry.computeBoundingSphere();
      water.renderOrder = -1; // 避免闪烁
      // water.geometry.boundingSphere.radius = Infinity;
      this.setAttribute2Empty(water.geometry);

      water._target = target; // ==> synchroVisible
      this.synchroVisible(water);

      water.position.copy(target.position);

      this.content.push(water);

      // target.material._water = this.water.material;
      target._water = water;
      water.isMainWater = true;

      WaterStyle.sharedReflection(water);
    }

    if (!target._water) target._water = _water;

    target.material = target._water.material;

    if (target._water.parent !== target.parent) {
      target.parent.attach(target._water);
      target._water.scale.set(1, 1, 1);
      target._water.updateMatrixWorld(true);
      const dir = new Vector3().setFromMatrixColumn(target._water.matrix, 2);
      target._water.position.add(dir.multiplyScalar(0.005));
    }

    this.computeBoundingSphere(target || this.node);
    // this.object.app.objectManger.attachMaterialPlugin(target._water);
  }

  shouldRenderMirror(water) {
    if (this.object.app.scene.overrideMaterial || !water.isMainWater) return false;
    return true;
  }

  static sharedWaters = [];

  static mainIndex = 0;

  static sharedReflection(water) {
    ObjectUtils.utilsArrayAddNode(this.sharedWaters, water);
    if (this.sharedWaters.length < 2) return;

    let max = -Infinity;
    let i = 0;
    _sphere.makeEmpty();
    this.sharedWaters.forEach((el, index) => {
      el.isMainWater = false;
      const sphere = el._target.geometry.boundingSphere
        .clone()
        .applyMatrix4(el._target.matrixWorld);
      _sphere.union(sphere);
      if (sphere.radius > max) {
        max = sphere.radius;
        i = index;
      }
    });

    this.mainIndex = i;
    const mainWater = this.sharedWaters[this.mainIndex];
    mainWater.isMainWater = true;

    this.sharedWaters.forEach(el => {
      if (el.material.uniforms.mirrorSampler) {
        el.material.uniforms.mirrorSampler.value = mainWater.mirrorRenderTarget.texture;
        el.material.uniforms.eye.value = mainWater.material.uniforms.eye.value;
        el.material.uniforms.textureMatrix.value = mainWater.material.uniforms.textureMatrix.value;
      }
    });

    mainWater.updateMatrixWorld(true);
    _sphere.applyMatrix4(_matrix4.copy(mainWater._target.matrixWorld).invert());
    mainWater.geometry.boundingSphere.radius = _sphere.radius;
  }

  // 材质复用
  // eslint-disable-next-line no-unused-vars
  setupGlobalWater(water) {
    // if (_globalWater) {
    //   _globalWater = water;
    //   _globalWater.isGlobalWater = true;
    // }
  }

  computeBoundingSphere() {
    _sphere.makeEmpty();
    this.content.forEach(obj => {
      this.traverse(el => {
        if (el.isMesh && !el.isWater) {
          if (el.material?.id === obj.material?.id) {
            const sphere = el.geometry.boundingSphere.clone().applyMatrix4(el.matrixWorld);
            _sphere.union(sphere);
          }
        }
      });
      obj.updateMatrixWorld(true);
      _sphere.applyMatrix4(_matrix4.copy(obj.matrixWorld).invert());
      obj.geometry.boundingSphere.radius = _sphere.radius;
    });
  }

  enter() {
    if (this.entering) return;
    this.traverse(el => {
      if (el.isMesh && !el.isWater) {
        this.materialConvert(el);
      }
    });

    this.entering = true;
  }

  // 材质被切换后处理
  exit() {
    this.content.forEach(el => {
      el.removeFromParent();
    });
    this.entering = false;
  }

  // 避免Framebuffer和活动纹理之间形成反馈循环。
  synchroVisible(object) {
    const scope = this;
    object._visible = true;
    Object.defineProperty(object, 'visible', {
      get() {
        return this._visible;
      },
      set(value) {
        this._visible = value;
        if (this._target && scope.object.app.activeCamera.layers.test(this.layers)) {
          // this._target.visible = value;
          // 使用layers避免与visible冲突
          if (value) {
            ObjectUtils.utilsLayerSwitching(this._target);
          } else {
            ObjectUtils.utilsLayerSwitching(this._target, Layers.hidden);
          }

          if (this.isMainWater && scope.constructor.sharedWaters?.length > 1) {
            scope.constructor.sharedWaters.forEach(el => {
              el.material.visible = value;
            });
          }
        }
      }
    });
  }

  setAttribute2Empty(geometry) {
    Object.keys(geometry.attributes).forEach(attr => {
      geometry.attributes[attr].onUploadCallback = function () {
        if (this.array && ArrayBuffer.isView(this.array)) {
          const ArrayType = this.array.constructor;
          this.array = new ArrayType(0);
        } else {
          this.array = [];
        }
      };
    });
    geometry.idEmptyGeometry = true;
  }

  reset(data) {
    setTimeout(() => {
      super.reset(data);
      this.resetProperties(
        ['waterColor', 'sunColor', 'alpha', 'distortionScale', 'size', 'direction', 'flowSpeed'],
        data
      );
    }, 300);
  }

  /**
   * @description 设置/获取水的颜色
   * @param {number|string|Color} value - 水颜色
   */
  set waterColor(value) {
    if (value === this._waterColor) return;
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
    this._waterColor = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyColor2(material, 'waterColor', c);
        });
      }
    });
  }

  get waterColor() {
    if (
      !BaseUtils.isValid(this._waterColor) &&
      this.object.node?.material?.uniforms?.waterColor?.value?.getHexString
    ) {
      this._waterColor = `#${this.object.node.material?.uniforms?.waterColor?.value.getHexString()}`;
    }
    return this._waterColor;
  }

  /**
   * @description 设置/获取太阳光的颜色
   * @param {number|string|Color} value - 太阳光颜色
   */
  set sunColor(value) {
    if (value === this._sunColor) return;
    const c = BaseUtils.parseColor(value, this.object.app.renderer.outputColorSpace);
    this._sunColor = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          this.applyColor2(material, 'sunColor', c);
        });
      }
    });
  }

  get sunColor() {
    if (
      !BaseUtils.isValid(this._sunColor) &&
      this.object.node?.material?.uniforms?.sunColor?.value?.getHexString
    ) {
      this._sunColor = `#${this.object.node?.material?.uniforms?.sunColor?.value.getHexString()}`;
    }
    return this._sunColor;
  }

  /**
   * @description 设置/获取水的透明度
   * @param {number} value - 透明度
   */
  set alpha(value) {
    if (this._alpha === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._alpha = value;

    this.handleCommonProperty('alpha', _value);
  }

  get alpha() {
    return this._alpha || this.object.node?.material?.uniforms?.alpha?.value;
  }

  /**
   * @description 设置/获取波浪的强度
   * @param {number} value - 波浪的强度
   */
  set distortionScale(value) {
    if (this._distortionScale === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._distortionScale = value;

    this.handleCommonProperty('distortionScale', _value);
  }

  get distortionScale() {
    return this._distortionScale || this.object.node?.material?.uniforms?.distortionScale?.value;
  }

  /**
   * @description 设置/获取波浪的密度
   * @param {number} value - 波浪的密度
   */
  set size(value) {
    if (this._size === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._size = value;

    this.handleCommonProperty('size', _value);
  }

  get size() {
    return this._size || this.object.node?.material?.uniforms?.size?.value;
  }

  /**
   * @description 设置/获取水流向
   * @param {number} value - 1 正向 -1 反向
   */
  set direction(value) {
    if (this._direction === value) return;
    this._direction = value;
  }

  get direction() {
    return this._direction;
  }

  /**
   * @description 设置/获取水流速度
   * @param {number} value -流速
   */
  set flowSpeed(value) {
    if (this._direction === value) return;
    this._flowSpeed = value;
  }

  get flowSpeed() {
    return this._flowSpeed;
  }

  applyCommonProperty(material, property, value) {
    const _value = value;
    if (_value === undefined) return;
    if (material.uniforms && material.uniforms[property]) {
      material.uniforms[property].value = _value;

      if (property === 'alpha') {
        material.transparent = _value < 1.0;
        material.needsUpdate = true;
      }
    }
  }

  applyColor2(material, property, color) {
    if (!material) return;
    const _color = color;
    if (!_color) return;
    if (
      material.uniforms &&
      material.uniforms[property] &&
      material.uniforms[property].value.isColor
    ) {
      material.uniforms[property].value.copy(_color);
    }
  }

  get water() {
    return this.object?.water;
  }

  applyUpdate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.object.app.animationManager.regist(this.animationKey, () => {
        this.content.forEach(el => {
          if (el.parent && el.material.visible)
            el.material.uniforms.time.value += this.flowSpeed * this.direction * 0.0005;
        });
      });
    }
    // if (this.signRegistUpdate) {
    //   // 移除动画
    //   this.object.app.animationManager.unload(this.animationKey);
    //   this.signRegistUpdate = false;
    // }
  }

  dispose() {
    this.constructor.sharedWaters = [];
    this.constructor.mainIndex = 0;
  }
}
