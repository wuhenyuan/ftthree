import { Vector3, Group, Matrix4, InstancedMesh, InstancedBufferAttribute } from 'three';
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer';
import BaseNode from '../BaseNode';
import Box3Mixin from '../../box/Box3Mixin';
import ComputeZOrder from './ComputeZOrder';
import { BaseUtils, MathTool, ObjectUtils } from '../../../utils';
import DomNode from '../dom/DomNode';
import { _transformEvent } from '../../../events/index';

const _v3 = new Vector3();
const _yAxis = new Vector3();

export default class IconNode extends BaseNode {
  static type = 'Icon';

  constructor(...args) {
    super(...args);
    this.isIconNode = true;

    this.followCamera = 'all'; // 默认总朝向相机
    this.sizeAttenuation = false; // 是否随景深缩放
    this.center = 'center'; // 图标原点
    this.contentType = 'text'; // 内容默认文本
    this._userContentType = 'text';

    this.overallSize = 80; // 整体尺寸
    this.contentSize = 16; // 内容尺寸

    this.originalSize = null; // 图标原始大小

    this.referenceLength = 0.0; // 参照长度

    this._zOrder = 0;
    this.boxLocal = new Box3Mixin();
    const boxSize = 0.00001;
    this.boxLocal.min.set(-boxSize * 1, -boxSize * 2, -boxSize * 3);
    this.boxLocal.max.set(boxSize * 3, boxSize * 2, boxSize * 1);

    ComputeZOrder.add(this);

    this.addEventListener('removed', () => {
      if (this.block_removed_event) return; // 频繁删除添加的节点需中断该事件 注：绘制工具使用
      if (this.domNode) {
        // 移除css2d dom
        this.remove(this.domNode);
        if (this.domNode.element) this.domParnet?.appendChild(this.domNode.element);
      }
      if (this.css3d) {
        // 移除css3d dom
        // css3d remove
        this.remove(this.css3d);
      }
      ComputeZOrder.remove(this);
    });

    this._visible = true;
    this._css3d = null;
    this._url = null;
    this._heightHalf = 200; // 窗口半高度

    this._txtDom = null;
    this._imgDom = null;
    this._svg = null;
    this._text = null;
  }

  /**
   * @description 添加实例
   * @param sourceNode
   * @param data
   * @param instanceParent
   */
  addInstance(sourceNode, data, instanceParent) {
    if (!sourceNode || !data) return;
    const instance = sourceNode.getInstance();
    this.instance = instance;
    instance.instancCount++;
    const matrix = ObjectUtils.utilsGetMatrix4ByTransform(data.position, data.rotation, data.scale);
    ObjectUtils.utilsArrayAddNode(instance.instanceMatrix, matrix);
    this.proxyGroup = this.createProxyGroup(matrix);
    matrix.proxyGroup = this.proxyGroup;

    // this.proxyGroup.boxLocal = sourceNode.model.boxLocal;
    this.boxLocal = sourceNode.boxLocal;

    if (this.css3d) this.model.removeFromParent(); // 删除非实例化内容
    this.css3d = this.proxyGroup;

    this.updateInstance();

    if (instanceParent) instanceParent.add(instance);
  }

  getInstance() {
    const { css3d } = this;
    if (this.instance) return this.instance;

    const instancedGroup = new Group();
    instancedGroup.isInstancedGroup = true;

    const wMatrix = this.matrix.clone();
    new Matrix4().decompose(this.position, this.quaternion, this.scale);
    this.updateMatrixWorld(true);

    let g;
    css3d.traverse(el => {
      if (el.isMesh) {
        g = el.geometry.clone().applyMatrix4(el.matrixWorld);
        const instancedMesh = new InstancedMesh(g, el.material, 0);
        instancedMesh.castShadow = true;
        instancedMesh.receiveShadow = true;
        instancedGroup.add(instancedMesh);
      }
    });

    wMatrix.decompose(this.position, this.quaternion, this.scale);

    this.instance = instancedGroup;
    instancedGroup.instancCount = 0;
    instancedGroup.instanceMatrix = [];

    return this.instance;
  }

  updateInstance() {
    const { instance } = this;
    if (!instance) return;
    const validMatrix = instance.instanceMatrix.filter(el => el._visible);
    const validLength = validMatrix.length;

    instance.traverse(el => {
      if (!el.isInstancedMesh) return;
      el.instanceMatrix = new InstancedBufferAttribute(new Float32Array(validLength * 16), 16);
      el.count = validLength;
      for (let i = 0; i < validLength; i++) {
        validMatrix[i]._instanceId = i;
        el.setMatrixAt(i, validMatrix[i]);
      }

      el.boundingSphere = null;
    });
  }

  /**
   * 创建实例化物体的代理组
   *
   * @param matrix
   */
  createProxyGroup(matrix) {
    if (!matrix) return null;
    const proxyGroup = new Group();
    proxyGroup.isProxyGroup = true;
    proxyGroup.matrix = matrix;
    // eslint-disable-next-line no-param-reassign
    matrix.proxyGroup = proxyGroup;
    proxyGroup.matrix._visible = true;
    matrix.decompose(proxyGroup.position, proxyGroup.quaternion, proxyGroup.scale);
    // this.bindEvent(proxyGroup);

    // event
    // eslint-disable-next-line no-undef
    proxyGroup.addEventListener(_transformEvent.type, () => {
      this.updateInstance();
    });
    proxyGroup.userData = this.userData;

    const scope = this;
    Object.defineProperty(proxyGroup, 'visible', {
      set(value) {
        this._visible = value;
        this.matrix._visible = value;
        scope.updateInstance();
      },
      get() {
        return this._visible;
      }
    });

    proxyGroup.visible = true;

    return proxyGroup;
  }

  set visible(val) {
    this._visible = val;
    if (this.css3d) {
      this.css3d.visible = val;
      if (this.css3d.element) {
        this.css3d.element.style.display = val === true ? '' : 'none';

        // 解决隐藏图标后无法获取正确的宽高，导致计算误差问题
        if (this._params) {
          this.setContent(this._params);
        }
      }
    }
  }

  get visible() {
    return this._visible;
  }

  get userContentType() {
    return this._userContentType;
  }

  set userContentType(value) {
    this._userContentType = value;
  }

  get txtDom() {
    return this._txtDom;
  }

  set txtDom(value) {
    this._txtDom = value;
  }

  get imgDom() {
    return this._imgDom;
  }

  set imgDom(value) {
    this._imgDom = value;
  }

  get svg() {
    return this._svg;
  }

  set svg(value) {
    this._svg = value;
  }

  get text() {
    return this._text;
  }

  set text(value) {
    this._text = value;
  }

  set renderer(value) {
    this._renderer = value;
  }

  get renderer() {
    return this._renderer;
  }

  set referenceLength(value) {
    this._referenceLength = value;
  }

  get referenceLength() {
    return this._referenceLength;
  }

  /**
   * @param {string} url - 背景图资源路径
   */
  setBackground(url) {
    if (this._url === url) return;
    if (url) {
      this._url = url;
      if (!this.css3d || !this.backgroundElement) {
        const element = this.createElenemt(url);
        this.createCss3d(element);
        element.style.pointerEvents = 'none';
        this.visible = this._visible; // 同步显隐的状态
      }

      const { backgroundElement } = this;

      if (backgroundElement) {
        backgroundElement.src = url;
      }
    }
  }

  /**
   * @param {object} params - 参数列表
   * @param {string} params.contentType - 内容方式 text: 文本 img: 图片
   */
  setContent(params) {
    if (!this.visible || !this._backgroundLoadEnd) {
      this._params = params;
      return;
    }
    this._params = undefined;
    this.contentType = params.contentType;
    this.txtDom = this.css3d.element.querySelector('.icon-content-text');
    this.imgDom = this.css3d.element.querySelector('.icon-content-img');
    this.txtDom.style.visibility = 'hidden';
    this.imgDom.style.visibility = 'hidden';
    if (params.contentType === 'text') {
      this.setContent2Text(this.txtDom, params);
    } else {
      this.setContent2Svg(this.imgDom, params);
    }
  }

  setContent2Text(el, style) {
    if (!style.text) {
      el.style.visibility = 'hidden'; // 无文本内容不显示
      return;
    }

    const ratio = this.getScaleRatio(style.size || 6);
    const fontSize = this.contentSize * ratio;

    this.setCssStyle(el, {
      background: style.textBackground || 'rgba(210,210,210,0.25)',
      fontStyle: style.fontStyle || 'normal',
      fontWeight: style.fontWeight || 'normal',
      fontFamily: style.fontFamily || 'Source Han Sans CN-Normal, Source Han Sans CN',
      color: style.color || '#000',
      fontSize: `${fontSize}px`
    });

    el.innerHTML = style.text;

    // if (this.userContentType === 'icon') {
    //   this.imgDom.style.visibility = this.svg ? 'visible' : 'hidden';
    //   this.txtDom.style.visibility = 'hidden';
    // } else {
    //   this.imgDom.style.visibility = 'hidden';
    //   this.txtDom.style.visibility = this.text ? 'visible' : 'hidden';
    // }

    this.setContentEnd(el, style);
  }

  setContent2Svg(el, style) {
    if (!style.svg) {
      el.style.visibility = 'hidden'; // 无文本内容不显示
      return;
    }

    const { svg, color = '#000', size = 6 } = style;

    svg.childNodes.forEach(node => {
      if (node.setAttribute) node.setAttribute('fill', color); // 填充颜色
      if (node.style?.fill) node.style.fill = color;
    });

    const svgData = new XMLSerializer().serializeToString(svg);

    el.setAttribute(
      'src',
      `data:image/svg+xml;base64,${window.btoa(unescape(encodeURIComponent(svgData)))}`
    );

    el.onload = () => {
      const s = el.width / el.height;
      const ratio = this.getScaleRatio(size);
      const _size = this.contentSize;
      let w;
      let h;
      if (s > 1.0) {
        w = _size * s * ratio;
        h = _size * ratio;
      } else {
        w = _size * ratio;
        h = (_size / s) * ratio;
      }
      this.setCssStyle(el, {
        width: `${w}px`,
        height: `${h}px`
      });

      this.setContentEnd(el, style);
    };
    // if (this.userContentType === 'icon') {
    //   this.imgDom.style.visibility = this.svg ? 'visible' : 'hidden';
    //   this.txtDom.style.visibility = 'hidden';
    // } else {
    //   this.imgDom.style.visibility = 'hidden';
    //   this.txtDom.style.visibility = this.text ? 'visible' : 'hidden';
    // }
  }

  setContentEnd(el, style) {
    // if (!this.visible) return;
    setTimeout(() => {
      this.updateReferenceLength();
      this.setContentOffset(el, style);
      // 彻底设置完样式后 再显示相应内容
      if (this.userContentType === 'icon') {
        this.imgDom.style.visibility = this.svg ? 'visible' : 'hidden';
        this.txtDom.style.visibility = 'hidden';
      } else {
        this.imgDom.style.visibility = 'hidden';
        this.txtDom.style.visibility = this.text ? 'visible' : 'hidden';
      }
    }, 500);
  }

  // 更新移动参照长度
  updateReferenceLength() {
    const iconBackground = this.backgroundElement;

    const h = this.backgroundElement.style.height ? iconBackground.style.height.split(`px`)[0] : 80;

    this.referenceLength = h / 1.65;
  }

  // 设置文本或图片的偏移，相对屏幕
  setContentOffset(el, style) {
    const { size = 6, offsetX = 0, offsetY = 0 } = style;
    const ratio = this.getScaleRatio(size);

    const iconContainer = this.css3d.element.querySelector('.icon-container');

    const w = iconContainer.clientWidth;
    const h = iconContainer.clientHeight;
    const domW = el.clientWidth;
    const domH = el.clientHeight;

    const _offsetX = offsetX * this.referenceLength * ratio;
    const _offsetY = offsetY * this.referenceLength * ratio;

    this.setCssStyle(el, {
      left: `${w / 2 - domW / 2 + _offsetX}px`,
      bottom: `${h / 2 - domH / 2 + _offsetY}px`
    });
  }

  // 缩放比例
  getScaleRatio(size) {
    const s = (MathTool.clamp(size, 1.0, 20.0) - 5.0) * 0.15 + 1.0;
    return s;
  }

  setTextStyle() {}

  createElenemt() {
    const scope = this;
    const element = document.createElement('div');
    const container = document.createElement('div');
    container.className = `icon-container`;
    container.style.display = 'flex';
    container.style.justifyContent = 'center';
    container.style.alignitems = 'center';
    container.style.position = 'relative';
    container.style.pointerEvents = 'none';
    // 图片宽度0是为了初始化加载时不显示原尺寸的图片，设置样式后再显示
    container.innerHTML = `
      <img class='icon-background' src="" style='width: 0'>
      <div class='icon-content-text' style='position: absolute; padding: 2px; white-space: nowrap'></div>
      <img class='icon-content-img' style='position: absolute'>
      `;
    this._backgroundLoadEnd = false;
    // 加载完处理
    container.querySelector('.icon-background').onload = function () {
      scope._backgroundLoadEnd = true;
      scope.originalSize = this.naturalHeight;

      const iconBack = container.querySelector('.icon-background');
      if (iconBack) {
        const size = scope.overallSize;
        const aspect = iconBack.naturalWidth / iconBack.naturalHeight || 1.0;

        scope.setCssStyle(iconBack, {
          width: `${size * aspect}px`,
          height: `${size}px`
        });

        if (scope._params) {
          scope.setContent(scope._params);
        }
      }
    };

    element.appendChild(container);

    // element.style.pointerEvents = 'none';
    // element.className = 'aaaaa';

    return element;
  }

  createCss3d(element) {
    const css3d = new CSS3DObject(element);

    if (css3d) {
      this.css3d = css3d;
      this.add(css3d);

      this.setFollowCamera(this.followCamera);
      css3d.rotation2D = 0;

      this.bindEvent();
    }
  }

  bindEvent() {
    const scope = this;

    this.css3d.onBeforeRender = function () {
      const camera = arguments[2];
      if (!camera || !camera.isCamera) return;
      const cameraDir = camera.getWorldDirection(_v3);
      cameraDir.x += 0.0001;
      cameraDir.normalize();
      const position = scope.getWorldPosition(_v3.clone());
      const delta = position.clone().sub(camera.position).dot(cameraDir);
      if (!scope.sizeAttenuation && delta > 0.001) {
        scope._lastPosition = scope.position.clone();
        const fov = camera.projectionMatrix.elements[5] * scope.heightHalf + 1.0;
        const dir = position.clone().sub(camera.position).normalize(); //
        const delta2 = MathTool.clamp(Math.acos(cameraDir.dot(dir)), 0, 1.0);

        const d = fov / Math.cos(delta2);

        scope.position.copy(camera.position.clone().addScaledVector(dir, d + scope._zOrder * 0.5));
        if (scope.parent) {
          scope.position.sub(scope.parent.position);
        }

        scope.updateMatrixWorld(true);
      }

      if (scope.followCamera === 'horizontal') {
        // 水平跟随相机
        camera.getWorldDirection(_yAxis);
        // _yAxis.setFromMatrixColumn(camera.matrixWorld, 1);
        _yAxis.y = 0;
        _yAxis.negate();
        _yAxis.normalize();

        scope.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), _yAxis);

        scope.lookAt(scope.position.clone().add(_yAxis.multiplyScalar(10)));

        scope.updateMatrixWorld(true);
      }
    };

    this.css3d.onAfterRender = function () {
      if (!scope.sizeAttenuation) {
        if (scope._lastPosition) {
          scope.position.copy(scope._lastPosition);
          scope._lastPosition = undefined;
          scope.updateMatrixWorld(true);
        }
      }
    };
  }

  /**
   * 设置图标大小是否因相机深度而衰减。默认为false
   *
   * @param {boolean} value - 大小是否因相机深度而衰减
   */
  setSizeAttenuation(value) {
    this.sizeAttenuation = !!value;
  }

  /**
   * 设置图标朝向相机方式
   *
   * @param {string} value - all：完全朝向相机 horizontal: 水平朝向 none: 完全不朝向，默认all
   */
  setFollowCamera(value = 'all') {
    this.followCamera = value;
    if (this.followCamera === 'all') {
      this.css3d.isCSS3DSprite = true;
    } else {
      this.css3d.isCSS3DSprite = false;
    }
  }

  /**
   * 设置图标原点
   *
   * @param {string} value - center：中点 bottom: 底部中心
   */
  setCenter(value) {
    const iconContainer = this.css3d.element.querySelector('.icon-container');
    if (!iconContainer) return;
    this.center = value;
    if (this.center === 'bottom') {
      this.setCssStyle(iconContainer, {
        transform: 'translate(0, -50%)'
      });
    } else if (this.center === 'center') {
      this.setCssStyle(iconContainer, {
        transform: 'translate(0, 0)'
      });
    }
  }

  // 设置css样式
  setCssStyle(target, opts) {
    Object.keys(opts).forEach(key => {
      target.style[key] = opts[key];
    });
  }

  set css3d(value) {
    this._css3d = value;
  }

  get css3d() {
    return this._css3d;
  }

  get backgroundElement() {
    if (!this.css3d) return null;
    return this.css3d.element.querySelector('.icon-background');
  }

  /**
   * 设置/获取窗口高度一半
   *
   * @param {number} value - 窗口高度的一半，默认200
   */
  set heightHalf(value) {
    if (BaseUtils.parseFloat(value)) {
      this._heightHalf = value;
    }
  }

  get heightHalf() {
    return this._heightHalf;
  }

  /**
   * @param {HTMLElement} options.element - dom
   * @param {HTMLElement} options.boxOffsetX - x坐标偏移
   * @param {HTMLElement} options.boxOffsetY - y坐标偏移
   * @param options
   */
  mountDom(options) {
    let domNode;
    if (this.domNode) {
      domNode = this.domNode;
    } else {
      this.domParnet = options.element.parentNode;
      domNode = new DomNode(options.element, this.renderer.domElement.parentNode.parentNode);
    }
    // eslint-disable-next-line no-unused-expressions
    domNode.parent !== this && this.add(domNode);
    domNode.updateMatrixWorld(true);
    domNode.visible = true;
    if (domNode.element) {
      domNode.element.style.top = '0';
      domNode.element.style.left = '0';
    }
    this.domNode = domNode;
    this.updateDom(options);
  }

  // 解除绑定
  unMountDom() {
    if (!this.domNode) return;
    this.domNode.visible = false;
  }

  updateDom(options) {
    if (!this.referenceLength) {
      this.updateReferenceLength();
    }
    const scale = this.referenceLength; // 遵循图标文字的尺寸参照
    if (options.element.boxManager) {
      // toCheck: 检查下面的for循环是否有问题
      // eslint-disable-next-line no-restricted-syntax
      for (const key in options.element.boxManager) {
        if (key !== this.BIIndex) {
          // eslint-disable-next-line no-param-reassign
          options.element.boxManager[key] = false;
          const target = this.editor.getObjectByProperty(key, undefined, this.editor.modelGroup);
          if (target) {
            target.unMountDom(); // 解除共享绑定
            target.domNode.element = null;
          }
        }
      }
    }
    this.domNode.update({
      element: options.element,
      domElement: this.renderer.domElement.parentNode.parentNode,
      offsetX: scale * options.boxOffsetX,
      offsetY: scale * options.boxOffsetY
    });

    this.domNode._boxOffsetX = options.boxOffsetX;
    this.domNode._boxOffsetY = options.boxOffsetY;
  }
}
