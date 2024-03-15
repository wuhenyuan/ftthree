import { TextureLoader, RepeatWrapping, PlaneGeometry, Vector3 } from 'three';
import { Water } from 'three/examples/jsm/objects/Water';
import BaseProxy from './BaseProxy';
import { BaseUtils, ObjectUtils } from '../../utils';
import { StyleMappingType, Layers } from '../../enum';
import baseMap from '../../assets/texture/waterNormals.jpg';

/**
 * 基于节点的效果控制
 *
 */
export default class EffectProxy extends BaseProxy {
  constructor(app, params) {
    super(app, params);
    this._glow = false;
    this.water = {};
  }

  /**
   * @description 设置/获取对象是否泛光
   * @param {boolean} value - 是否泛光
   */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    this.node._setGlow(value);
  }

  get glow() {
    return this._glow;
  }

  async deserialize(data) {
    super.deserialize(data);
    if (this.node) {
      this.glow = data.glow;
      if (data.styleType) {
        this.styleType = data.styleType;
        this.resetStyle(data.style);
      }
    }
  }

  /**
   * @description 设置/获取样式类型
   * @param {string} value - 样式类型 默认类型'Standard'
   */
  set styleType(value) {
    if (
      this.hasStyle &&
      this._styleType !== value &&
      Object.keys(StyleMappingType).includes(value)
    ) {
      return this._setStyle(value);
    }
    return null;
  }

  get styleType() {
    return this._styleType;
  }

  _setStyle(type) {
    const { style } = this;
    const { objects } = style;
    objects.forEach(object => {
      object._styleType = type;
      object.switchStyle();
    });
    return style;
  }

  switchStyle() {
    this.node.traverse(el => {
      if (el.isMesh) {
        el.material._default = el.material;
        switch (this._styleType) {
          case 'Water':
            this.createWater(
              {
                texture: 512, // 反射分辨率
                alpha: 0.9, // 透明度
                sunColor: 0xfffbf5, // 太阳光颜色
                waterColor: 0x2294ff, // 水面颜色
                distortionScale: 3, // 波浪深度
                size: 1, // 波浪密度
                sunDirection: [0.8, 0.8, 0.8]
              },
              el
            );
            break;
          default:
            break;
        }
      }
    });
  }

  createWater(opts, target) {
    if (!target) return;
    const {
      texture, // 反射分辨率
      alpha, // 透明度
      sunColor, // 太阳光颜色
      waterColor, // 水面颜色
      distortionScale, // 波浪深度
      size, // 波浪密度
      // direction,
      sunDirection
    } = opts;
    this.t = new TextureLoader().load(baseMap);
    this.t.wrapS = RepeatWrapping;
    this.t.wrapT = RepeatWrapping;
    const geometry = new PlaneGeometry(0.001, 0.001);
    const sundirection = new Vector3(...sunDirection);
    this.water = new Water(geometry, {
      textureWidth: texture || 1024,
      textureHeight: texture || 1024,
      waterNormals: this.t,
      sunDirection: sundirection || new Vector3(0.8, 0.8, 0.8),
      sunColor: sunColor || 0xfffbf5,
      waterColor: waterColor || 0x0051b6,
      distortionScale: distortionScale || 2,
      // side: DoubleSide,
      fog: true
    });

    this.water.shouldRender = () => {
      if (this.app.scene.overrideMaterial) return false;
      return true;
    };
    this.water.rotation.x = -Math.PI / 2;
    this.water.name = 'water';
    this.material = this.water.material;
    this.material.uniforms.alpha.value = alpha || 0.9;
    this.material.transparent = this.material.uniforms.alpha.value < 1.0;
    this.material.uniforms.size.value = size || 0.1;
    // clipping
    this.material.clipping = true;
    this.material.onBeforeCompile = shader => {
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
    this.water.geometry.computeBoundingSphere();
    // this.geometry.boundingSphere.radius = mesh.geometry.boundingSphere.radius * 1.25;
    this.water.geometry.boundingSphere.radius = Infinity;
    this.setAttribute2Empty(this.water.geometry);
    this.water._target = target; // ==> synchroVisible
    this.synchroVisible(this.water);

    this.water.position.copy(target.position);
    target.parent.add(this.water);

    target.material._water = this.water.material;
    target.material = this.water.material;

    this._style = null;
    // eslint-disable-next-line consistent-return
    return this.style;
  }

  setAttribute2Empty(geometry) {
    Object.keys(geometry.attributes).forEach(attr => {
      geometry.attributes[attr].onUploadCallback = function () {
        this.array = [];
      };
    });
    geometry.idEmptyGeometry = true;
  }

  synchroVisible(object) {
    const scope = this;
    Object.defineProperty(object, 'visible', {
      get() {
        return this._visible;
      },
      set(value) {
        this._visible = value;
        if (this._target && scope.app.activeCamera.layers.test(this.layers)) {
          // this._target.visible = value;
          // 使用layers避免与visible冲突
          if (value) {
            ObjectUtils.utilsLayerSwitching(this._target);
          } else {
            ObjectUtils.utilsLayerSwitching(this._target, Layers.hidden);
          }
        }
      }
    });
  }
}
