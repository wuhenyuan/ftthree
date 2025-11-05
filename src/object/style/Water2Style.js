/* eslint-disable no-restricted-globals */
import StandardStyle from './StandardStyle';
import { MathTool, BaseUtils } from '../../utils';
// eslint-disable-next-line import/no-cycle
import MeshWaterMaterial from '../../materials/MeshWaterMaterial';

export default class Water2Style extends StandardStyle {
  static type = 'Water2'; // 样式类型

  constructor(object) {
    super(object);
    this.isWater2 = true;

    // 默认参数
    this._direction = 0; // -180,180
    this._flowSpeed = 60;
    this._roughness = 0;
    this._color = '#262627';

    this.signRegistUpdate = false;
    this.animationKey = `${this.constructor.type}_Update_${this.uuid.toLocaleUpperCase()}`;

    this.applyUpdate();
    this.entering = false;
  }

  // 材质转换
  materialConvert(target) {
    const _water2 = target._water2 || this.node._water2;
    if (!_water2) {
      target._water2 = {
        material: new MeshWaterMaterial(target._default, this.object.app)
      };
      target._water2.material._original = target._default?._getOriginal();
    }

    if (!target) return;
    if (!target._water2) target._water2 = _water2;

    if (
      target.geometry &&
      !target.geometry.hasAttribute(`tangent`) &&
      !target._signResetAttributes
    ) {
      this.object.app.memoryManager.resetAttributes(target, true, () => {
        const { geometry } = target;
        if (!target._water2.originalAttributes) target._water2.originalAttributes = {};
        if (target._water2.originalAttributes.hadTangent === undefined) {
          target._water2.originalAttributes.hadTangent = geometry.hasAttribute(`tangent`);
        }
        geometry.deleteAttribute(`normal`);
        geometry.computeVertexNormals();
        geometry.computeTangents();
        // 销毁
        this.object.app.memoryManager.signUpload(
          target.geometry.attributes.tangent,
          target.geometry
        );
        this.object.app.memoryManager.signUpload(
          target.geometry.attributes.normal,
          target.geometry
        );
        const uvAttribute = target.geometry.attributes.uv;
        if (uvAttribute) {
          if (uvAttribute.array && ArrayBuffer.isView(uvAttribute.array)) {
            const ArrayType = uvAttribute.array.constructor;
            uvAttribute.array = new ArrayType(0);
          } else {
            uvAttribute.array = [];
          }
        }
      });
    }

    target._water2.material.visible = true;
    target.material = target._water2.material;
    console.log(
      '===================target.materail._pluginManager=====================',
      target.material
    );
  }

  enter() {
    if (this.entering && this.objects.length > 1) {
      // 共享材质
      const obj = this.objects[0];
      for (let i = 1; i < this.objects.length; i++) {
        this.objects[i].node._water2 = obj.node._water2;
      }

      this.traverse(el => {
        if (el.isMesh) {
          this.materialConvert(el);
        }
      });
    } else {
      this.traverse(el => {
        if (el.isMesh) {
          this.materialConvert(el);
        }
      });
    }
    this.entering = true;
  }

  // 材质被切换后处理
  exit() {
    this.objects.forEach(object => {
      object.node.traverse(el => {
        if (!el._water2) return;
        el._water2.material.visible = false;
        if (el.geometry) {
          // 需要重建法线，否则光照不正常
          const { geometry } = el;
          geometry.deleteAttribute(`normal`);
          geometry.computeVertexNormals();
          if (geometry.attributes.normal) {
            geometry.attributes.normal.needsUpdate = true;
          }
          const hadTangent = el._water2.originalAttributes?.hadTangent;
          if (hadTangent === false && geometry.hasAttribute(`tangent`)) {
            geometry.deleteAttribute(`tangent`);
          }
          el._signResetAttributes = false;
        }
        if (el._water2.originalAttributes) {
          delete el._water2.originalAttributes.hadTangent;
        }
      });
    });

    this.entering = false;
  }

  reset(data) {
    setTimeout(() => {
      super.reset(data);
      this.resetProperties(['direction', 'flowSpeed'], data);
    }, 300);
  }

  /**
   * @description 设置/获取水流向
   * @param {number} value -180,180
   */
  set direction(value) {
    if (this._direction === value) return;
    this._direction = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (!material.isMeshWaterMaterial || !material.normalMap) return;
          const _value = MathTool.angleToRadian(value);
          material.normalMap.rotation = _value;
        });
      }
    });
  }

  get direction() {
    if (!BaseUtils.isValid(this._direction) && this.object.node?.material) {
      this._direction = MathTool.radianToAngle(this.object.node?.material?.normalMap.rotation);
    }
    return this._direction;
  }

  /**
   * @description 设置/获取水流速度
   * @param {number} value -流速
   */
  set flowSpeed(value) {
    if (this._flowSpeed === value) return;
    this._flowSpeed = value;

    this.traverse(el => {
      if (!el.userData?.skipStyle) {
        this.changeMaterial(el, material => {
          if (!material.isMeshWaterMaterial) return;
          const plugin = material.getPlugin(`WaterFlowPlugin`);
          if (plugin) {
            plugin._speed = value * 0.00005;
          }
        });
      }
    });
  }

  get flowSpeed() {
    if (!BaseUtils.isValid(this._flowSpeed) && this.object.node?.material) {
      this._flowSpeed = this.object.node?.material?.getPlugin(`WaterFlowPlugin`)?._speed;
    }
    return this._flowSpeed;
  }

  /**
   * @description 重写设置颜色方法
   */
  setColor(material, _color, _mapIntensity) {
    material.setRampColor(_color.multiplyScalar(_mapIntensity));
  }

  applyMaps(material, property, texture, target) {
    super.applyMaps(material, property, texture, target);

    // 解决异步加载到贴图同步更新水流方向
    if (property === 'normalMap') {
      const tmpDirection = this._direction;
      this._direction = 0;
      this.direction = tmpDirection;
      if (isNaN(texture.rotation)) texture.rotation = 0;
    }
  }

  applyUpdate() {
    if (!this.signRegistUpdate) {
      // 注册动画
      //   this.signRegistUpdate = true;
      //   this.object.app.animationManager.regist(this.animationKey, () => {
      //   });
    }
  }
}
