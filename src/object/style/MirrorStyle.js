import { Camera, Matrix4, Vector3, Group } from 'three';
import MeshReflectorMaterial from '../../materials/MeshReflectorMaterial';
// import MaterialStyle from './MaterialStyle';
import StandardStyle from './StandardStyle';
import { BaseUtils, ObjectUtils } from '../../utils';
import { EPS } from '../../constants';

export default class MirrorStyle extends StandardStyle {
  static type = 'Mirror'; // 样式类型

  constructor(object) {
    super(object);

    this.isMirror = true;

    this.content = [];

    this._mixBlur = null; // 反射模糊强度 [0,1];
    this._mixStrength = null; // 反射强度
    this._mixContrast = null; // 反射对比度
    this._resolution = null; // 非缓冲分辨率，低=更快，高=更好的质量，更慢
    this._mirror = null; // 镜像环境，0 = 纹理颜色，1 = 拾取环境颜色
    this._metalness = null; // 金属度
    this._color = null; // 颜色
    this._targetId = null; // 目标id 在共享材质时使用
    this._blurResolution = null; // 模糊分辨率 [宽度，高度] 范围是min:[32-2048] max:[32-2048] , 默认[512, 512]
    this._depthScale = null; // 深度缩放 0-1， 控制深度的影响，0 表示不使用深度，1 表示最大深度效果。 默认1
    this._depthThreshold = null; // [min, max]深度范围 min=>[0,2] max=>[0,2]，默认[1,1.4]
    this._depthToBlurRatioBias = null; // 深度模糊比，远近影响模糊效果，范围[0-1], 默认0.5

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;

    // this.traverse(el => {
    //   this.changeMaterial(el, material => {
    //     material._getOriginal();
    //     if (this.node?.isMesh) {
    //       this.saveDefaultMessage(material);
    //     }
    //   });
    // });

    this.applyUpate();
    this.entering = false;
  }

  // saveDefaultMessage(material) {
  //   const _maps = [`map`];
  //   _maps.forEach(key => {
  //     if (material[key] && material[key].isTexture) {
  //       this[`_${key}`] = 'default'; // 材质默认贴图，未被更改过标识
  //       if (this._defaultFlipY === null) {  // 记录默认的贴图翻转
  //         this._defaultFlipY = material[key].flipY;
  //       }
  //     }
  //   });
  // }

  reset(data) {
    super.reset(data);
    this.resetProperties(
      [
        'mixBlur',
        'mixStrength',
        'mixContrast',
        'resolution',
        'mirror',
        'targetId',
        'blurResolution',
        'depthScale',
        'depthThreshold',
        'depthToBlurRatioBias'
      ],
      data
    );
  }

  enter() {
    if (this.entering) return;
    this.traverse(el => {
      if (el.isMesh) {
        this.materialConvert(el);
      }
    });
    this.entering = true;
  }

  set targetId(value) {
    this._targetId = value;

    if (BaseUtils.isValid(this._targetId) && this.node._reflector && this.objects.length > 1) {
      const target = this.objects.find(el => el.id === this._targetId);
      if (target) {
        this.adjustNormal(target.node, this.node._reflector);

        this.unshiftObject(target);
      } else {
        this._targetId = null;
      }
    } else {
      this._targetId = null;
    }
  }

  get targetId() {
    return this._targetId;
  }

  // 材质转换
  materialConvert(target) {
    const _reflector = target._reflector || this.node._reflector;
    if (!target._default) return;
    if (!_reflector) {
      const material = new MeshReflectorMaterial(
        this.object.app.renderer,
        this.object.app.activeCamera,
        this.object.app.scene,
        target,
        {
          mixBlur: 1, // 混合模糊 [0,1]
          mixStrength: 1.5, // 反射强度
          mixContrast: 1.0, // 反射对比
          resolution: 1024, // 非缓冲分辨率，低=更快，高=更好的质量，更慢
          blur: [512, 512], // 模糊地面反射(宽度，高度)，0跳过模糊
          minDepthThreshold: 1.0, // 深度纹理插值的下边缘(默认= 0)
          maxDepthThreshold: 1.4, // 深度纹理插值的上边缘(默认= 0)
          depthScale: 1, // 控制深度的影响，0 表示不使用深度，1 表示最大深度效果。
          // planeNormal: normal, // new Vector3(0, 1, 0) // 反射平面 根据模型设置对应平面
          bufferSamples: 8,
          depthToBlurRatioBias: 0.5
        },
        this.object.app
        // this.editor?.viewer?.composer?.bloomComposer
      );

      // target.geometry.computeVertexNormals();
      this.adjustNormal(target, { material });

      material.parent = target;

      const { defines } = material;
      material._original = target._default?._getOriginal();
      const originCompiler = material.onBeforeCompile;
      material.setValues(target._default);
      material.onBeforeCompile = originCompiler;
      material.defines = defines;
      // material.metalness = 0.6;
      // material.roughness = 1.0;

      if (material.kawaseBlurPass && !material.kawaseBlurPass.camera.isCamera) {
        material.kawaseBlurPass.camera = new Camera();
      }

      this.object.app.volumeLightRenderer.registerMaterial(target._reflector.material);
      // this.object.app.objectManger.attachMaterialPlugin(target._reflector.material);

      this.content.push(target._reflector);
    }
    if (!target._reflector) target._reflector = _reflector; // 共享材质处理
    if (!this._targetId) this._targetId = target.userData.__pId;

    // if (target.material && target.material !== target._reflector.material) {
    //   target.material.dispose();
    // }
    target._reflector.material.visible = true;
    target.material = target._reflector.material;
    // this.object.app.objectManger.attachMaterialPlugin(target._reflector.material);
  }

  adjustNormal(target, _reflector) {
    this.updateReflectorNormal(target, _reflector);

    this.adjustTranslate(target);
  }

  updateReflectorNormal(target, _reflector) {
    if (target.geometry.attributes.normal) {
      target.geometry.deleteAttribute('normal');
    }
    target.geometry.computeVertexNormals();
    this.object.app.memoryManager.signUpload(target.geometry.attributes.normal, target.geometry);

    const normal = new Vector3()
      .fromBufferAttribute(target.geometry.attributes.normal, 0)
      .normalize();

    if (_reflector) {
      // eslint-disable-next-line no-param-reassign
      _reflector.material.planeNormal = normal;
      // eslint-disable-next-line no-param-reassign
      _reflector.material.parent = target;

      target._reflector = _reflector;
    }
  }

  // 调整偏移 解决反射偏差问题
   adjustTranslate(target, normal) {
    if (target.geometry?._signAdjustTranslate && target._signAdjustTranslate) return;

    if (!target.geometry._signAdjustTranslate) {
      target.geometry.computeBoundingBox();
      const size = target.geometry.boundingBox.getSize(new Vector3());
      const dimensions = ['x', 'y', 'z'];
      const minDimension = dimensions.reduce(
        (min, dim) => (size[dim] < size[min] ? dim : min),
        dimensions[0]
      );

      const offset = target.geometry.boundingBox.min[minDimension];

      if (size[minDimension] < EPS) {
        const _normal = normal.clone().multiplyScalar(offset * -1);
        const _m1 = new Matrix4().makeTranslation(_normal);
        target.geometry.applyMatrix4(_m1);

        if (target.geometry.boundsTree) {
          target.geometry.computeBoundsTree();
        }

        const _normalW = ObjectUtils.utilsDirLocalToWorld(normal.clone().normalize(), target);

        const _normalL = ObjectUtils.utilsDirWorldToLocal(_normalW, target.parent);

        const proxy = this.object.app.getObjectById(target.userData.__pId);

        if (proxy) {
          _normalL.multiplyScalar(offset);
          target.__tempTranslateGroup = new Group();
          target.__tempTranslateGroup.name = '__tempTranslateGroup';
          const { parent } = target;
          parent.add(target.__tempTranslateGroup);
          target.__tempTranslateGroup.add(target);
          target.__tempTranslateGroup.position.copy(_normalL);
          target.geometry.__tempTranslateGroupPosition = target.__tempTranslateGroup.position;
        }
      }
      target.geometry._signAdjustTranslate = true;
    } else {
      // 共享几何体
      target.__tempTranslateGroup = new Group();
      target.__tempTranslateGroup.name = '__tempTranslateGroup';
      const { parent } = target;
      parent.add(target.__tempTranslateGroup);
      target.__tempTranslateGroup.add(target);
      target.__tempTranslateGroup.position.copy(target.geometry.__tempTranslateGroupPosition);
    }

    
    target._signAdjustTranslate = true;
  }

  // 材质被切换后处理
  exit() {
    this.traverse(el => {
      if (el._reflector) el._reflector.material.visible = false;
    });

    this.entering = false;
    this.targetId = null;
  }

  /**
   * @description 设置/获取镜面模糊程度，范围[0, 1]
   * @param {number} value - 模糊程度
   */
  set mixBlur(value) {
    if (this._mixBlur === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mixBlur = value;

    this.handleCommonProperty('mixBlur', _value);
  }

  get mixBlur() {
    return this._mixBlur || this.object.node?.material?.reflectorProps.mixBlur;
  }

  /**
   * @description 设置/获取镜像环境, 0 = 纹理颜色，1 = 拾取环境颜色
   * @param {number} value - 模糊程度
   */
  set mirror(value) {
    if (this._mirror === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mirror = value;

    this.handleCommonProperty('mirror', _value);
  }

  get mirror() {
    return this._mirror || this.object.node?.material?.reflectorProps.mirror;
  }

  /**
   * @description 设置/获取反射对比度
   * @param {number} value - 对比度
   */
  set mixContrast(value) {
    if (this._mixContrast === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mixContrast = value;

    this.handleCommonProperty('mixContrast', _value);
  }

  get mixContrast() {
    return this._mixContrast || this.object.node?.material?.reflectorProps.mixContrast;
  }

  /**
   * @description 设置/获取反射强度
   * @param {number} value - 反射强度
   */
  set mixStrength(value) {
    if (this._mixStrength === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._mixStrength = value;

    this.handleCommonProperty('mixStrength', _value);
  }

  get mixStrength() {
    return this._mixStrength || this.object.node?.material?.reflectorProps.mixStrength;
  }

  applyCommonProperty(material, property, value) {
    super.applyCommonProperty(material, property, value);
    const _value = value;
    // const _value = value || material._getOriginal().reflectorProps.value;
    if (_value === undefined) return;
    if (material.reflectorProps && material.reflectorProps[property] !== undefined) {
      material.reflectorProps[property] = _value;

      // if (property === 'mixBlur') {
      //   if (value === 1.0) {
      //     material.reflectorProps.minDepthThreshold = 0.01;
      //     material.reflectorProps.maxDepthThreshold = 0.01;
      //   } else {
      //     material.reflectorProps.minDepthThreshold = 0.7;
      //     material.reflectorProps.maxDepthThreshold = 1.0;
      //   }
      // }
    }
  }

  // /**
  //  * @description 设置/获取金属度
  //  * @param {number} value - 金属强度[0, 1]
  //  */
  // set metalness(value) {
  //   const _value = MathTool.clamp(BaseUtils.parseFloat(value), 0, 1);
  //   if (this._metalness === value) return;
  //   this._metalness = value;

  //   this.traverse(el => {
  //     if (!el.userData?.skipStyle) {
  //       this.changeMaterial(el, material => {
  //         material.metalness = _value;
  //       });
  //     }
  //   });
  // }

  // get metalness() {
  //   return this._metalness || this.object.node?.material?.metalness;
  // }

  /**
   * @description 设置/获取镜面效果分辨率
   * @param {number} value - 分辨率大小
   */
  set resolution(value) {
    if (this._resolution === value) return;
    const _value = BaseUtils.parseFloat(value);
    this._resolution = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (material.fbo1) {
            material.fbo1.setSize(_value, _value);
            material.fbo1.depthTexture.image.width = value;
            material.fbo1.depthTexture.image.height = value;
          }
          if (material.fbo2) material.fbo2.setSize(_value, _value);
          // material.kawaseBlurPass.setSize(400, 100);
        });
      }
    });
  }

  get resolution() {
    return this._resolution;
  }

  set blurResolution(value) {
    if (!BaseUtils.isArray(value)) return;
    if (
      BaseUtils.isArray(value) &&
      BaseUtils.isArray(this._blurResolution) &&
      this._blurResolution[0] === value[0] &&
      this._blurResolution[1] === value[1]
    )
      return;
    this._blurResolution = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          material.setBlurSize(this._blurResolution);
        });
      }
    });
  }

  get blurResolution() {
    return this._blurResolution || this.object.node?.material?._blur;
  }

  /**
   * @description 设置/获取镜面效果深度缩放，控制深度的影响，0 表示不使用深度，1 表示最大深度效果。
   * @param {number} value - 深度缩放 范围[0,1]
   */
  set depthScale(value) {
    if (this._depthScale === value) return;
    const _value = BaseUtils.parseFloat(value);

    this._depthScale = _value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          material.setDepthScale(this._depthScale);
        });
      }
    });
  }

  get depthScale() {
    return this._depthScale || this.object.node?.material?.reflectorProps.depthScale;
  }

  /**
   * @description 设置/获取镜面效果深度模糊比 这个参数决定了深度信息对模糊效果的影响强度，控制了当物体更远离镜面时，模糊效果的强度。
   * @param {number} value - 深度缩放 范围[0,1]
   */
  set depthToBlurRatioBias(value) {
    if (this._depthToBlurRatioBias === value) return;
    const _value = BaseUtils.parseFloat(value);

    this._depthToBlurRatioBias = _value;

    this.handleCommonProperty('depthToBlurRatioBias', this._depthToBlurRatioBias);
  }

  get depthToBlurRatioBias() {
    return (
      this._depthToBlurRatioBias || this.object.node?.material?.reflectorProps.depthToBlurRatioBias
    );
  }

  /**
   * @description 设置/获取镜面效果深度范围
   * @param {number} value - 深度范围 min=>[0,2] max=>[0,2]
   */
  set depthThreshold(value) {
    if (!BaseUtils.isArray(value)) return;
    if (
      BaseUtils.isArray(value) &&
      BaseUtils.isArray(this._blur) &&
      this._blur[0] === value[0] &&
      this._blur[1] === value[1]
    )
      return;
    this._depthThreshold = value;

    this.handleCommonProperty('minDepthThreshold', this._depthThreshold[0]);
    this.handleCommonProperty('maxDepthThreshold', this._depthThreshold[1]);
  }

  get depthThreshold() {
    return (
      this._depthThreshold || [
        this.object.node?.material?.reflectorProps.minDepthThreshold,
        this.object.node?.material?.reflectorProps.maxDepthThreshold
      ]
    );
  }

  applyUpate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      this.signRegistUpdate = true;
      this.object.app.animationManager.regist(this.animationKey, () => {
        this.content.forEach(el => {
          if (
            !el.material.visible ||
            ObjectUtils.utilsFindParent(el.material.parent.parent, o => o.visible === false)
          )
            return;
          const { matrixWorldAutoUpdate } = this.object.app.scene;
          this.object.app.scene.matrixWorldAutoUpdate = false;
          el.material.update();
          this.object.app.scene.matrixWorldAutoUpdate = matrixWorldAutoUpdate;
        });
      });
    }
  }
}
