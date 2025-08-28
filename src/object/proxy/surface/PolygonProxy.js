import { RepeatWrapping } from 'three';
import BaseProxy from '../BaseProxy';
import polygonAlpha from '../../../assets/texture/polygon/polygonAlpha.jpg';
import BaseUtils from '../../../utils/BaseUtils';

export default class PolygonProxy extends BaseProxy {
  static type = 'PolygonFace';

  /**
   * @description 重复贴图顶面多边形
   * @param {object} options - 参数
   * @param {string} options.name - 多边形名称
   * @param {Array} options.path - 多边形路径
   * @param {string} options.faceMap - 顶面贴图
   * @param {string} options.faceAlphaMap - 顶面透明贴图
   * @param {string} options.color - 顶面颜色
   * @param {number} options.faceOpacity - 顶面透明度
   * @param {number} options.facePosition - 顶面位置 top 1 bottom -1
   * @param {number} options.repeat - 贴图重复次数
   * @param {Array} options.scale - 顶面缩放
   * @param app
   * @param params
   */
  constructor(app, params) {
    super(app, params);
    this.app = app;
    this.data = params;
    this.node = null;
    this.isRepeatFace = true; // 标识

    window.node = this;
    this.app.animationManager.regist(`update${Math.random()}`, this.update.bind(this));
  }

  get glow() {
    return this._glow;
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
        if (!el.ignoreTraverse) {
          el.layers.enable(1);
        }
      });
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse) {
          el.layers.set(0);
        }
      });
    }
  }

  createRepeatFace() {
    const { id, name, facePosition, color, faceOpacity, repeat, scale, path, glow } = this.data;

    // 构建顶面
    this.node.createFace({
      facePosition,
      color,
      faceOpacity,
      faceMap: this.faceMap,
      faceAlphaMap: this.faceAlphaMapTexture,
      repeat,
      scale,
      path
    });

    this.node.createBorderLine(this.data);

    if (this.node.face) {
      this.glow = glow;
    }

    // 注册动画（如果需要动态更新纹理效果）
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  update() {
    if (this.node?.lineMaterial) {
      const { node } = this;

      // line-mesh实现
      // node.lineMaterial.uniforms.dashOffset.value += 0.0001;
      // node.lineMaterial.uniforms.dashOffset.value %= 1;
      // fatline 实现
      node.lineMaterial.dashOffset += 0.01;

      // 屏幕空间的线宽，需要更新屏幕尺寸
      node.lineMaterial.resolution.set(this.app.size[0], this.app.size[1]);
    }
  }

  select() {
    if (!this.data.useSelectStyle) return;
    const {
      selectedColor,
      selectedBorderColor,
      faceMap,
      selectedFaceMap,
      faceAlphaMap,
      selectedFaceAlphaMap,
      borderStyle,
      selectedBorderStyle
    } = this.data;
    if (this.node && this.node.face) {
      this.node.face.material.color.set(selectedColor);
      this.node.borderline.material.color.set(selectedBorderColor);
      if (faceMap !== selectedFaceMap) {
        this.node.face.material.map = this.selectedFaceMap;
        this.node.face.material.needsUpdate = true;
      }
      if (faceAlphaMap !== selectedFaceAlphaMap) {
        this.node.face.material.alphaMap = this.selectedFaceAlphaMap;
        this.node.face.material.needsUpdate = true;
      }
      if (borderStyle !== selectedBorderStyle) {
        const isDashed = selectedBorderStyle === 'dashed';
        const isNone = selectedBorderStyle === 'none';
        this.node.lineMaterial.dashed = isDashed;
        if (isNone) {
          this.node.borderline.visible = false;
        } else {
          this.node.borderline.visible = true;
        }
      }
    }
  }

  deSelect() {
    if (!this.data.useSelectStyle) return;
    const {
      color,
      borderColor,
      faceMap,
      selectedFaceMap,
      faceAlphaMap,
      selectedFaceAlphaMap,
      borderStyle,
      selectedBorderStyle
    } = this.data;
    if (this.node && this.node.face) {
      this.node.face.material.color.set(color);
      this.node.borderline.material.color.set(borderColor);
      if (faceMap !== selectedFaceMap) {
        this.node.face.material.map = this.faceMap;
        this.node.face.material.needsUpdate = true;
      }
      if (faceAlphaMap !== selectedFaceAlphaMap) {
        this.node.face.material.alphaMap = this.faceAlphaMap;
        this.node.face.material.needsUpdate = true;
      }
      if (borderStyle !== selectedBorderStyle) {
        const isDashed = borderStyle === 'dashed';
        const isNone = borderStyle === 'none';
        this.node.lineMaterial.dashed = isDashed;
        if (isNone) {
          this.node.borderline.visible = false;
        } else {
          this.node.borderline.visible = true;
        }
      }
    }
  }

  updateStyle(data) {
    const {
      color,
      selectedColor,
      faceMap,
      faceAlphaMap,
      selectedFaceMap,
      selectedFaceAlphaMap,
      useSelectStyle
    } = data;

    if (color && color !== this.data.color) {
      this.data.color = color;
      this.node.face.material.color.set(color);
    }

    if (selectedColor && selectedColor !== this.data.selectedColor) {
      this.data.selectedColor = selectedColor;
      this.data.selectedColor = selectedColor;
    }

    if (faceMap !== undefined && faceMap !== this.data.faceMap) {
      this.data.faceMap = faceMap;
      this.load(faceMap, 'faceMap');
    }

    if (faceAlphaMap !== undefined && faceAlphaMap !== this.data.faceAlphaMap) {
      this.data.faceAlphaMap = faceAlphaMap;
      this.load(faceAlphaMap, 'faceAlphaMap');
    }

    if (useSelectStyle !== undefined && this.data.useSelectStyle !== useSelectStyle) {
      this.data.useSelectStyle = useSelectStyle;
      this.data.useSelectStyle = useSelectStyle;
    }

    if (selectedFaceMap !== undefined && selectedFaceMap !== this.data.selectedFaceMap) {
      this.data.selectedFaceMap = selectedFaceMap;
      this.load(selectedFaceMap, 'selectedFaceMap');
    }
    if (
      selectedFaceAlphaMap !== undefined &&
      selectedFaceAlphaMap !== this.data.selectedFaceAlphaMap
    ) {
      this.data.selectedFaceAlphaMap = selectedFaceAlphaMap;
      this.load(selectedFaceAlphaMap, 'faceAlphaMap');
    }

    this.updateBorderStyle(data);
  }

  updateBorderStyle(data) {
    const {
      borderColor,
      borderWidth,
      borderStyle,
      borderOpacity,
      selectedBorderColor,
      dashSize,
      selectedBorderStyle
    } = data;
    // borderStyle: 'dashed', // none, dashed, solid
    // borderColor: 0xb4dbab,
    // borderWidth: 0.5,
    // borderGrow: true,

    if (borderColor && borderColor !== this.data.borderColor) {
      this.data.borderColor = borderColor;
      this.node.lineMaterial.color.set(borderColor);
    }

    if (borderWidth && borderWidth !== this.data.borderWidth) {
      this.data.borderWidth = borderWidth;
      this.node.lineMaterial.linewidth = borderWidth;
    }

    if (borderOpacity !== undefined && borderOpacity !== this.data.borderOpacity) {
      this.data.borderOpacity = borderOpacity;
      this.node.lineMaterial.opacity = borderOpacity;
    }

    if (dashSize !== undefined && dashSize !== this.data.dashSize) {
      this.node.lineMaterial.dashSize = dashSize;
      this.node.lineMaterial.gapSize = dashSize;
    }
    if (borderStyle && borderStyle !== this.data.borderStyle) {
      this.data.borderStyle = borderStyle;
      // mesh-line
      // if (borderStyle && borderStyle !== this.data.borderStyle) {
      //   this.data.borderStyle = borderStyle;
      //   this.node.lineMaterial.dashArray = borderStyle === 'dashed' ? 0.01 : 0;
      //   if (borderStyle === 'none') {
      //     this.node.borderline.visible = false;
      //   } else {
      //     this.node.borderline.visible = true;
      //   }
      // }
      this.node.lineMaterial.dashed = borderStyle === 'dashed';
      if (borderStyle === 'none') {
        this.node.borderline.visible = false;
      } else {
        this.node.borderline.visible = true;
      }
    }

    if (selectedBorderStyle && selectedBorderStyle !== this.data.selectedBorderStyle) {
      this.data.selectedBorderStyle = selectedBorderStyle;
    }
    if (selectedBorderColor && selectedBorderColor !== this.data.selectedBorderColor) {
      this.data.selectedBorderColor = selectedBorderColor;
    }
  }

  /**
   *  序列化方法
   */
  serialize() {}

  /**
   * 反序列化方法
   */
  async deserialize(data) {
    if (!this.node || data.faceMap !== this.faceMap) {
      const node = this.app.objects.createNode('PolygonFace');
      this.node = node;
      if (node) {
        super.deserialize(data);
        if (data.faceMap) {
          super.deserialize(data);
          await this.load(data.faceMap, 'faceMap');
        }
        if (data.faceAlphaMap) {
          await this.load(
            data.faceAlphaMap === 'default' ? polygonAlpha : data.faceAlphaMap,
            'faceAlphaMap'
          );
        }
        if (data.selectedFaceMap) {
          await this.load(data.selectedFaceMap, 'selectedFaceMap');
        }
        if (data.selectedFaceAlphaMap) {
          await this.load(
            data.selectedFaceAlphaMap === 'default' ? polygonAlpha : data.selectedFaceAlphaMap,
            'selectedFaceAlphaMap'
          );
        }
        if (node.isReady()) {
          this.data = data;
          this.createRepeatFace();
        }
      }
    }
  }

  // 简单的纹理加载封装
  async load(map, type = 'map') {
    this[`_${type}`] = map;
    if (!map) return;
    if (map) this[`${type}Texture`] = await this.app.loader.load(map);
    const texture = map ? this[`${type}Texture`] : null;
    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }
    if (texture) {
      texture.wrapS = RepeatWrapping;
      texture.wrapT = RepeatWrapping;
      texture.anisotropy = 16;
    }

    switch (type) {
      case 'faceMap':
        this.faceMap = texture;
        if (this.node && this.node.face) {
          this.node.face.material.map = texture;
          this.node.face.material.needsUpdate = true;
        }
        break;
      case 'faceAlphaMap':
        this.faceAlphaMap = texture;
        if (this.node && this.node.face) {
          this.node.face.material.alphaMap = texture;
          this.node.face.material.needsUpdate = true;
        }
        break;
      case 'selectedFaceMap':
        this.selectedFaceMap = texture;
        break;
      case 'selectedFaceAlphaMap':
        this.selectedFaceAlphaMap = texture;
        break;
      default:
        break;
    }
  }
}
