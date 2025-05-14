/* eslint-disable import/extensions */
import { Plane } from 'three';
import { ContraryY } from '../../constants';
// eslint-disable-next-line import/no-cycle
import RevealProxy from './RevealProxy';
import { BaseUtils, ObjectUtils } from '../../utils';
import { Layers as LayerEnum } from '../../enum';
import RegisterMaterialPlugin from '../../materialPlugin/index';

/**
 * 样式类型集
 *
 * @enum {string}
 * @readonly
 */
export const StyleTypes = [
  'Standard', // 默认样式
  'Water', // 水样式
  'Mirror', // 镜面样式
  'MultiAlphaChannel', // 多透明通道样式
  'Gloss', // 光泽样式
  'Water2' // 水2样式
];

/**
 * 基于节点的效果控制
 *
 */
export default class EffectProxy extends RevealProxy {
  constructor(app, params) {
    super(app, params);
    this._glow = null;
    this._isAO = null;
    this._clippingModel = null;
    this.app.renderer.localClippingEnabled = true;
    this._disableSSR = false;
    this._outLine = false;
    this._snowCover = true;
    this._rainCover = true;
    this._fogs = true;
    this._leavesSway = false;
    this._branchesSway = false;
  }

  // set fogs(value) {
  //   this.node.traverse(el => {
  //     if (el.isMesh && el.material) {
  //       if (el.material._pluginManager && el.material._pluginManager.pluginInstalled('FogsPlugin')) {
  //         const fogsPlugin = el.material._pluginManager.getPluginByName('FogsPlugin');
  //         if (fogsPlugin) {
  //           fogsPlugin.isEnabled = value;
  //         }
  //       } else {
  //         RegisterMaterialPlugin.register(el.material, 'Fogs', this.app);
  //         const fp = el.material._pluginManager.getPluginByName('FogsPlugin');
  //         if (fp) {
  //           fp.isEnabled = value;
  //         }
  //       }
  //     }
  //   });
  //   this._fogs = value;
  // }

  set fogs(value) {
    this.node.traverse(el => {
      if (el.isMesh && el.material) {
        const materials = Array.isArray(el.material) ? el.material : [el.material];
        materials.forEach(mat => {
          if (mat._pluginManager && mat._pluginManager.pluginInstalled('FogsPlugin')) {
            const fogsPlugin = mat._pluginManager.getPluginByName('FogsPlugin');
            if (fogsPlugin) {
              fogsPlugin.isEnabled = value;
            }
          } else {
            RegisterMaterialPlugin.register(mat, 'Fogs', this.app);
            const fp = mat._pluginManager?.getPluginByName('FogsPlugin');
            if (fp) {
              fp.isEnabled = value;
            }
          }
        });
      }
    });
    this._fogs = value;
  }

  get fogs() {
    return this._fogs;
  }

  /**
   * @description 设置/获取对象是否根据全局风要素进行摇摆（这个对象适配的是树叶对接，其他类型对象可能出现怪异效果）
   * @param {boolean} value - 是否开启树叶风吹效果
   */
  set leavesSway(value) {
    this.node.traverse(el => {
      if (el.isMesh && el.material) {
        if (
          value &&
          (!el.material._pluginManager ||
            !el.material._pluginManager.pluginInstalled('LeavesSwayPlugin'))
        ) {
          RegisterMaterialPlugin.register(el.material, 'LeavesSway', this.app);
        } else if (el.material._pluginManager.pluginInstalled('LeavesSwayPlugin')) {
          const leavesSwayPlugin = el.material._pluginManager.getPluginByName('LeavesSwayPlugin');
          if (leavesSwayPlugin) {
            leavesSwayPlugin.isEnabled = value;
          }
        }
      }
    });
    this._leavesSway = value;
  }

  get leavesSway() {
    return this._leavesSway;
  }

  /**
   * @description 设置/获取对象是否根据全局风要素进行摇摆（这个对象适配的是树枝对接，其他类型对象可能出现怪异效果）
   * @param {boolean} value - 是否开启树干风吹效果
   */

  set branchesSway(value) {
    this.node.traverse(el => {
      if (el.isMesh && el.material) {
        if (
          value &&
          (!el.material._pluginManager ||
            !el.material._pluginManager.pluginInstalled('BranchesSwayPlugin'))
        ) {
          RegisterMaterialPlugin.register(el.material, 'BranchesSway', this.app);
        } else if (el.material._pluginManager.pluginInstalled('BranchesSwayPlugin')) {
          const branchesSwayPlugin =
            el.material._pluginManager.getPluginByName('BranchesSwayPlugin');
          if (branchesSwayPlugin) {
            branchesSwayPlugin.isEnabled = value;
          }
        }
      }
    });
    this._branchesSway = value;
  }

  get branchesSway() {
    return this._branchesSway;
  }

  /**
   * @description 设置/获取对象是否开启雪覆盖效果
   */
  set snowCover(value) {
    this._snowCover = value;
    if (this.app.sky.weatherGlobalConfig.weather.weatherType !== 'snow') return;
    this.node.traverse(el => {
      if (el.isMesh && el.material) {
        if (
          el.material._pluginManager &&
          el.material._pluginManager.pluginInstalled('SnowCoverPlugin')
        ) {
          const snowCoverPlugin = el.material._pluginManager.getPluginByName('SnowCoverPlugin');
          if (snowCoverPlugin) {
            snowCoverPlugin.isEnabled = value;
          }
        } else {
          RegisterMaterialPlugin.register(el.material, 'SnowCover', this.app);
          const sp = el.material._pluginManager.getPluginByName('SnowCoverPlugin');
          if (sp) {
            sp.isEnabled = value;
          }
        }
      }
    });
  }

  get snowCover() {
    return this._snowCover;
  }

  /**
   * @description 设置/获取对象是否开启雨覆盖效果
   */
  set rainCover(value) {
    this._rainCover = value;
    if (this.app.sky.weatherGlobalConfig.weather.weatherType !== 'rain') return;
    this.node.traverse(el => {
      if (el.isMesh && el.material) {
        if (
          el.material._pluginManager &&
          el.material._pluginManager.pluginInstalled('RainCoverPlugin')
        ) {
          const rainCoverPlugin = el.material._pluginManager.getPluginByName('RainCoverPlugin');
          if (rainCoverPlugin) {
            rainCoverPlugin.isEnabled = value;
          }
        } else {
          RegisterMaterialPlugin.register(el.material, 'RainCover', this.app);
          const rp = el.material._pluginManager.getPluginByName('RainCoverPlugin');
          if (rp) {
            rp.isEnabled = value;
          }
        }
      }
    });
  }

  get rainCover() {
    return this._rainCover;
  }

  /**
   * @description 设置/获取对象是否泛光
   * @param {boolean} value - 是否泛光
   */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    if (!this.app.EffectManager._passes.bloomPass) return;
    if (_value) {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.enable(LayerEnum.glow);
      });
      if (this.node.instance) {
        this.node.instance.traverse(el => {
          if (!el.ignoreTraverse) el.layers.enable(LayerEnum.glow);
        });
      }
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.disable(LayerEnum.glow);
      });
      if (this.node.instance) {
        this.node.instance.traverse(el => {
          if (!el.ignoreTraverse) el.layers.disable(LayerEnum.glow);
        });
      }
    }
  }

  get glow() {
    return this._glow;
  }

  /**
   * @description 设置/获取对象是否不遮挡泛光
   * @param {boolean} value - 是否不遮挡泛光， 默认值为false，即遮挡辉光
   */
  set disableBloomOcclusion(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._disableBloomOcclusion || !this.node) return;
    this._disableBloomOcclusion = value;
    if (!this.app.EffectManager._passes.bloomPass) return;
    if (_value) {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.enable(LayerEnum.disableBloomOcclusion);
      });
      if (this.node.instance) {
        this.node.instance.traverse(el => {
          if (!el.ignoreTraverse) el.layers.enable(LayerEnum.disableBloomOcclusion);
        });
      }
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.disable(LayerEnum.disableBloomOcclusion);
      });
      if (this.node.instance) {
        this.node.instance.traverse(el => {
          if (!el.ignoreTraverse) el.layers.disable(LayerEnum.disableBloomOcclusion);
        });
      }
    }
  }

  get disableBloomOcclusion() {
    return this._disableBloomOcclusion;
  }

  set isAO(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._isAO || !this.node) return;
    this._isAO = value;
    if (!this.app.EffectManager._passes.gtaoPass) return;
    if (_value) {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.enable(LayerEnum.ao);
      });
      if (this.node.instance) {
        this.node.instance.traverse(el => {
          if (!el.ignoreTraverse) el.layers.enable(LayerEnum.ao);
        });
      }
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) el.layers.disable(LayerEnum.ao);
      });
      if (this.node.instance) {
        this.node.instance.traverse(el => {
          if (!el.ignoreTraverse) el.layers.disable(LayerEnum.ao);
        });
      }
    }
  }

  get isAO() {
    return this._isAO;
  }

  /**
   * @description 设置/获取对象是否描边
   * @param {boolean} value - 是否描边
   */
  set outLine(value) {
    this._outLine = value;
    if (value) {
      // 设置描边样式
      const style = {
        outlineIntensity: this.outlineIntensity,
        outlineColor: this.outlineColor
      };
      this.app.EffectManager.setOutlineStyle(style);
      // 模型描边
      this.app.EffectManager.highLightObject(this);
    } else {
      // 取消模型描边
      this.app.EffectManager.cancelHighLightObject(this);
    }
  }

  get outLine() {
    return this._outLine;
  }

  set disableSSR(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._disableSSR || !this.node) return;
    this._disableSSR = value;
    if (this.app.EffectManager._passes.ssrPass.ssrEffect) {
      if (_value) {
        this.node.traverse(el => {
          this.app.EffectManager._passes.ssrPass.ssrEffect.selects.push(el);
        });
      } else {
        this.node.traverse(el => {
          ObjectUtils.utilsArrayRemoveNode(
            this.app.EffectManager._passes.ssrPass.ssrEffect.selects,
            el
          );
        });
      }
    }
  }

  get disableSSR() {
    return this._disableSSR || true;
  }

  /**
   * @description  设置是否扫光 （半透明没有深度值，不参与扫光）
   * @param {boolean} value - 是否开启
   */
  set flow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._flow || !this.node) return;
    this._flow = value;
    if (this.app.EffectManager._passes.flowPass) {
      if (_value) {
        this.node.traverse(el => {
          this.app.EffectManager._passes.flowPass.selectedObjects.push(el);
        });
      } else {
        this.node.traverse(el => {
          ObjectUtils.utilsArrayRemoveNode(
            this.app.EffectManager._passes.flowPass.selectedObjects,
            el
          );
        });
      }
    }
  }

  get flow() {
    return this._flow;
  }

  /**
   * @description  设置是否上下扫光 （半透明没有深度值，不参与扫光）
   * @param {boolean} value - 是否开启
   */
  set sweepTop(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._sweepTop || !this.node) return;
    this._sweepTop = value;
    if (this.app.EffectManager._passes.sweepTopPass) {
      if (_value) {
        this.node.traverse(el => {
          this.app.EffectManager._passes.sweepTopPass.selectedObjects.push(el);
        });
      } else {
        this.node.traverse(el => {
          ObjectUtils.utilsArrayRemoveNode(
            this.app.EffectManager._passes.sweepTopPass.selectedObjects,
            el
          );
        });
      }
    }
  }

  get sweepTop() {
    return this._sweepTop;
  }

  _clearClipping() {
    this.node.traverse(el => {
      if (el.isMesh) {
        ObjectUtils.utilsTraverseMaterial(el.material, material => {
          material.clippingPlanes = null;
          material.clipShadows = false;
        });
      }
    });
    this._clippingModel = null;
    this.app._clippingModel = false;
  }

  _updateClippingPlane() {
    this.node.traverse(el => {
      if (el.isMesh) {
        el.node = this.node;
        ObjectUtils.utilsTraverseMaterial(el.material, material => {
          // 无关联node或者node已经被移除或者node被隐藏的不做裁剪处理
          if (!this.node || !this.node.parent || !this.node.visible) {
            material.clippingPlanes = null;
            return;
          }
          const srcProps = this.app.propertiesManager.get(this.id);
          if (srcProps.dsts && srcProps.dsts.length) {
            const planes = [];
            for (let i = 0, l = srcProps.dsts.length; i < l; i++) {
              const plane = srcProps.dstPlanes[i];
              const dstsNode = srcProps.dsts[i].node;
              if (
                !srcProps.dstsMatrixWorld[i] ||
                !dstsNode.matrixWorld.equals(srcProps.dstsMatrixWorld[i])
                // || !srcProps.dsts[i].boxLocal ||
                // srcProps.dsts[i].boxLocal.isEmpty()
              ) {
                // 必要时更新
                const box = ObjectUtils.utilsGetBox(dstsNode);
                plane.setFromNormalAndCoplanarPoint(ContraryY, box.max);
                srcProps.dstsMatrixWorld[i] = dstsNode.matrixWorld.clone();
              }
              planes.push(plane);
            }
            material.clippingPlanes = planes;
          } else material.clippingPlanes = null;

          material.clipShadows = true;
        });
      }
    });
    this.app._clippingModel = true;
  }

  /**
   * @description 设置/获取对象是否被剖切
   * @param {string} value - 剖切面模型
   */
  set clippingModel(value) {
    const dst = this.app.getObjectById(value);
    const animationName = `clippingModel_Update_${this.id}`;
    if (dst && value !== this.id) {
      this._clippingModel = value;
      const srcProps = this.app.propertiesManager.get(this.id);
      // 一个模型只能被一个模型所剖析
      srcProps.dstPlanes = [];
      srcProps.dsts = [];
      srcProps.dstsMatrixWorld = [];
      if (this.id !== dst.id) {
        if (srcProps.dsts.indexOf(dst) === -1) {
          srcProps.dsts.push(dst);
          srcProps.dstPlanes.push(new Plane());
          dst.isDstPlane = true;
        }
      }

      this.app.animationManager.regist(animationName, this._updateClippingPlane.bind(this));
    } else {
      this._clearClipping.call(this);
      this.app.animationManager.unload(animationName);
    }
  }

  get clippingModel() {
    return this._clippingModel;
  }

  async deserialize(data) {
    if (data.styleType) {
      if (data.styleType === 'Mirror' && data.style) {
        // 场景恢复时切换了镜面材质， 需先恢复标准材质状态
        this._styleType = 'Standard';
        this.resetStyle(data.style);
        this._style.exit();
        this._style = null;
      }
      this._styleType = data.styleType;
      // eslint-disable-next-line no-param-reassign
      if (this._styleType !== 'Standard' && !data.style) data.style = {}; // 初始化切换了样式又不带样式数据主动生成样式
    }
    // if (data.)
    super.deserialize(data);
    if (this.node) {
      this.resetProperty('glow', { glow: data.glow || data.isBloom });
      this.resetProperty('isAO', data);
      this.resetProperty('disableBloomOcclusion', data);
      this.resetProperty('outLine', data);
      this.resetProperty('flow', data);
      this.resetProperty('disableSSR', data);
      this.resetProperty('leavesSway', data);
      this.resetProperty('branchesSway', data);
      this.resetProperty('fogs', data);
      this.resetProperty('snowCover', data);
      this.resetProperty('rainCover', data);

      // this.glow = data.glow;
      // this.clippingModel = data.displayMode;
    }
  }

  /**
   * @description 设置/获取样式类型
   * @param {string} value - 样式类型 默认类型'Standard', 水'Water'，镜面：'Mirror'
   */
  set styleType(value) {
    if (this.hasStyle && StyleTypes.includes(value)) {
      return this._setStyle(value);
    }
    return this._style;
  }

  get styleType() {
    return this._styleType;
  }

  _synchronizationProperty(type, source, target) {
    switch (type) {
      case 'MultiAlphaChannel':
        target.side = source.side;
        break;
      // case 'Mirror':
      //   break;
      default:
        break;
    }
  }

  _setStyle(type) {
    const { style } = this;
    const { objects } = style;
    if (!objects.length) return;
    const [object] = objects;
    objects.forEach(obj => {
      ObjectUtils.utilsTraverseData(obj, el => {
        if (el._styleType !== type) {
          el._styleType = type;
          if (el._style) {
            el._style.exit();
            el._style = null;
          }
        }
      });
    });
    // eslint-disable-next-line consistent-return
    const curStyle = object._getStyle();
    // 处理共享材质
    if (objects.length && objects.length > 1) {
      for (let i = 1; i < objects.length; i++) {
        curStyle.add(objects[i]);
      }
    }

    if (objects.length > 1) {
      curStyle.unshiftObject(this);
    }

    curStyle.enter();

    this._synchronizationProperty(type, style, curStyle);

    // eslint-disable-next-line consistent-return
    return curStyle;
  }
}
