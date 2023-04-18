// eslint-disable-next-line max-classes-per-file
import { Object3D, MathUtils, FileLoader, Vector3, Vector2 } from 'three';
import DomNode, { RenderDOM } from './BiPlatformBox';
import CSS3dBoard from './CSS3dBoard';

// const loadEndEvent = { type: 'loadEnd' }; // 加载完成事件
// const _beforeRenderEvent = { type: 'beforeRender' }; // 帧渲染之前执行事件
const drawContentEndEvent = { type: 'drawContentEnd' }; // 内容绘画结束事件
const iconClass = '.icon-background';

// 复数icon时计算渲染顺序
class ComputeZOrder {
  static filterIconNodeArray() {
    return ComputeZOrder.iconNodeArray.filter(
      item => item.visible && item.CSS3DObject && item.fixedSizeFlag
    );
  }

  static sceneOnBeforeRender() {
    const arr = ComputeZOrder.filterIconNodeArray();
    const { camera } = ComputeZOrder.viewer;
    arr.forEach(el => {
      const objectData = {
        distanceToCameraSquared: RenderDOM.getDistanceToSquared(camera, el)
      };

      ComputeZOrder.cache.objects.set(el, objectData);
    });

    ComputeZOrder.zOrder(arr);
  }

  static zOrder(_result) {
    const sorted = _result.sort((a, b) => {
      if (a.renderOrder !== b.renderOrder) {
        return b.renderOrder - a.renderOrder;
      }

      const distanceA = ComputeZOrder.cache.objects.get(a).distanceToCameraSquared;
      const distanceB = ComputeZOrder.cache.objects.get(b).distanceToCameraSquared;

      return distanceA - distanceB;
    });

    for (let i = 0, l = sorted.length; i < l; i += 1) {
      sorted[i].zOrder = i;
    }
  }

  static dispose(uuid) {
    ComputeZOrder.cache.objects = new WeakMap();
    ComputeZOrder.iconNodeArray.splice(
      ComputeZOrder.iconNodeArray.findIndex(i => i.uuid === uuid),
      1
    );
  }
}

// 兼容多个icon，防止icon初始化时还原为空数组
ComputeZOrder.iconNodeArray = [];
ComputeZOrder.cache = { objects: new WeakMap() };

class BiPlatformIcon extends Object3D {
  /**
   * @param viewer
   * @param {*} data - BI项目的icon原始上级数据
   */
  constructor(viewer, data) {
    super();
    this.viewer = viewer;

    // icon真实/固定大小初始配置
    this.realSize = 80;
    this.fixedSize = 80;
    this.realFontSize = 16;
    this.fixedFontSize = 16;

    this.referenceLength = 0.0;
    this.fileLoader = new FileLoader();

    this.zOrder = 0;

    ComputeZOrder.iconNodeArray.push(this);
    ComputeZOrder.viewer = viewer;
    this.viewer.scene.onBeforeRender = ComputeZOrder.sceneOnBeforeRender;

    // object3d被移除事件
    this.addEventListener('removed', () => {
      if (this.domNode) {
        this.remove(this.domNode);
      }
      if (this.CSS3DObject) {
        this.remove(this.CSS3DObject);
      }
      ComputeZOrder.dispose(this.uuid);
    });

    this.boxVisible = false;
    this.name = data.name;

    // icon的配置数据
    this.BIData = data.options;
    this.createCSS3D();
  }

  // 根据矩阵信息 创建css3d实体类
  createCSS3D() {
    const { url, position, scale } = this.BIData;
    const container = BiPlatformIcon.createElenemtString(url);
    const css3d = new CSS3dBoard({
      name: 'roadlabelboard',
      faceCamera: true,
      position: position || [0, 0, 0],
      scale: scale || [1, 1, 1],
      style: {
        className: 'img',
        html: container
      },
      renderOrder: 1,
      attr: {}, // 属性信息，可以任意附加属性
      show: true,
      scaleByDistance: false,
      zoomOptions: {
        ascale: 0.66,
        visibleZoom: 1
      },
      pointerEvents: false
    });
    this.CSS3dBoard = css3d;
    // this.viewer.addEntityLayer([css3d], `css3d_${this.name || ''}`);

    // const css3dEntity = css3d.entities[0];
    // css3dEntity.lookAt(
    //   css3dEntity.position.clone().add(css3dEntity.position.clone().normalize().multiplyScalar(100))
    // );
    // css3dEntity.element.style.transformOrigin = '50% 50% 0';
    // css3dEntity.element.style.width = 'auto';
    // css3dEntity.element.style.height = 'auto';

    // this.add(this.CSS3DObject);
  }

  initContent() {
    this.setStyle(this.BIData);

    this.css3DObjectBindEvent();

    this.css3DObjectMountDom();

    // 加载完dom后更新内容样式
    this.CSS3DObject.element.querySelector(iconClass).onload = () => {
      this.update();
    };
  }

  setStyle(BIData) {
    if (!BIData) return;
    this.style = {
      // -----------public-------------
      fixedSizeFlag: BIData.iconSize === 'fix', // 固定大小 真实大小
      // -----------icon-------------
      basePattern: BIData.basePattern || 'none', // 图标背景类型 none 无 circle圆 square方 diamond菱形 hexagon六边
      iconBackground: BIData.iconBackground || 'rgba(255, 141, 38, 1)', // 背景颜色，只在basePattern不为none的时候有效
      // -----------content public-------------
      contentType: BIData.iconContentType,
      contentOffsetX: BIData.offsetX,
      contentOffsetY: BIData.offsetY,
      // -----------content text-------------
      fontFamily: BIData.fontFamily,
      fontSize: BIData.fontSize,
      color: BIData.color,
      fontWeight: BIData.fontWeight,
      fontStyle: BIData.fontStyle,
      contentText: BIData.content,
      textBackground: BIData.textBackground,
      // -----------content icon-------------
      contentImg: BIData.iconImg,
      contentSize: BIData.innerIconSize,
      contentColor: BIData.innerIconColor
    };
  }

  // 由BI大屏应用的组件id 挂载对应弹窗
  css3DObjectMountDom() {
    const { boxIndex, boxOffsetX, boxOffsetY } = this.BIData;
    if (!boxIndex) return;
    const css3dEntity = this.CSS3DObject;

    css3dEntity.mountDom = element => {
      const ele = element;
      let domNode;
      if (this.domNode) domNode = this.domNode;
      else domNode = new DomNode(element, this.viewer.renderer.domElement.parentNode.parentNode);

      css3dEntity.add(domNode);
      domNode.updateMatrixWorld(true);

      let transformHeight;
      // 根据传入组件是否默认隐藏处理
      if (ele.style.opacity === '0') {
        ele.style.opacity = '1';
        transformHeight = parseFloat(ele.style.height);
      } else {
        transformHeight = ele.clientHeight;
      }
      // 设置弹窗横纵向偏移
      domNode.setOffsetScreen(boxOffsetX || 0, boxOffsetY || transformHeight / 2 + 10);
      this.domNode = domNode;
    };

    this.CSS3dBoard.click = () => {
      this.boxVisible = !this.boxVisible;
      if (!this.domNode) {
        const element = document.querySelectorAll(`[index='${boxIndex}']`)[0];
        css3dEntity.mountDom(element);
      }
      this.domNode.visible = !!this.boxVisible;
    };

    this.viewer.animationManager.regist(this.name.concat('Update_MapDom', this.id), () => {
      RenderDOM.update({
        scene: this.viewer.scene, // 场景
        camera: this.viewer.camera, // 相机
        size: this.viewer.renderer.getSize(new Vector2())
      });
    });
  }

  css3DObjectBindEvent() {
    // 实现icon相对屏幕固定大小
    this.CSS3DObject.onBeforeRender = () => {
      const cameraDir = this.viewer.camera.getWorldDirection(new Vector3());
      const delta = this.CSS3DObject.position
        .clone()
        .sub(this.viewer.camera.position)
        .dot(cameraDir);
      if (this.fixedSizeFlag && delta > 0.3) {
        this.oldPosition = this.CSS3DObject.position.clone();
        const heightHalf = this.getRendererSize().y / 2;
        const fov = this.viewer.camera.projectionMatrix.elements[5] * heightHalf;
        const dir = this.CSS3DObject.position.clone().sub(this.viewer.camera.position).normalize();
        const deltaNew = Math.acos(cameraDir.dot(dir));
        const d = fov / Math.cos(deltaNew);
        this.CSS3DObject.position.copy(
          this.viewer.camera.position.clone().addScaledVector(dir, d + this.zOrder * 0.5)
        );
        this.CSS3DObject.updateMatrixWorld(true);
      }
    };

    this.CSS3DObject.onAfterRender = () => {
      if (this.style.fixedSizeFlag && this.oldPosition) {
        this.CSS3DObject.position.copy(this.oldPosition);
        delete this.oldPosition;
      }
    };
  }

  // icon-content-text显示icon文字内容 icon-content-img显示icon内嵌图标
  static createElenemtString(accessibleUrl) {
    // const iconImgString = (new XMLSerializer()).serializeToString(this.iconImg);
    return `
        <div class='icon-container' style='display: flex; justify-content: center; align-items: center; position: relative; pointer-events: all;'>
            <img class='icon-background' src="${accessibleUrl}">
            <div class='icon-content-text' style='position: absolute; padding: 2px; white-space: nowrap'></div>
            <img class='icon-content-img' style='position: absolute'>
        </div>
    `;
  }

  getRendererSize() {
    return this.viewer.renderer.getSize(new Vector2());
  }

  updateContent() {
    this.addEventListener(drawContentEndEvent.type, this.drawContentEnd);
    this.drawContent();
  }

  drawContent(_style) {
    const style = _style || this.style;
    const conentText = this.CSS3DObject.element.querySelector('.icon-content-text');
    const conentImg = this.CSS3DObject.element.querySelector('.icon-content-img');

    conentText.style.visibility = 'hidden';
    conentImg.style.visibility = 'hidden';
    // 根据BIData配置决定内容是文字/内嵌图标
    if (style.contentType === 'text') {
      this.drawContent2Text(style, conentText);
    } else {
      this.drawContent2Icon(style, conentImg);
    }
  }

  drawContent2Text(style, $dom) {
    const textEle = $dom;
    // 文字内容为空时隐藏元素
    if (!style.contentText) {
      textEle.style.visibility = 'hidden';
      this.dispatchEvent({
        ...drawContentEndEvent,
        dom: textEle
      });
      return;
    }
    // 根据固定/真实大小调整大小比例
    const ratio = BiPlatformIcon.getScaleRatio(this.style.fontSize);
    const fontSize = (this.fixedSizeFlag ? this.fixedFontSize : this.realFontSize) * ratio;

    // 更新文字内容样式
    BiPlatformIcon.setCssStyle(textEle, {
      background: style.textBackground,
      fontStyle: style.fontStyle,
      fontWeight: style.fontWeight,
      fontFamily: style.fontFamily,
      color: style.color,
      fontSize: `${fontSize}px`
    });
    textEle.innerHTML = style.contentText;

    textEle.style.visibility = 'visible';

    this.dispatchEvent({
      dom: textEle,
      ...drawContentEndEvent
    });
  }

  drawContent2Icon(style, $dom) {
    const imgEle = $dom;
    // 内嵌图标链接为空时默认隐藏
    if (!style.contentImg) {
      imgEle.style.visibility = 'hidden';
      this.dispatchEvent({
        dom: imgEle,
        ...drawContentEndEvent
      });
      return;
    }

    this.fileLoader.load(style.contentImg, svg => {
      // 将svg解析为dom结构方便插入css3dBoard
      const parser = new DOMParser();
      const doc = parser.parseFromString(svg, 'image/svg+xml');
      // 根据配置更新svg样式
      this.updateContentIcon(doc.documentElement, style, imgEle);
    });

    imgEle.style.visibility = 'visible';
  }

  /**
   *
   * @param {*} svg - svg转换的DOM树
   * @param {*} style - 内嵌svg样式
   * @param {*} $img - 图标内svg插槽
   */
  updateContentIcon(svg, style, $img) {
    const imgEle = $img;
    // 赋予svg图标定制颜色
    svg.childNodes.forEach(el => {
      el.setAttribute('fill', style.contentColor);
    });
    // 根据svg的DOM 构建一个代表 DOM 树的 XML 字符串
    const svgData = new XMLSerializer().serializeToString(svg);
    imgEle.setAttribute(
      'src',
      `data:image/svg+xml;base64,${window.btoa(unescape(encodeURIComponent(svgData)))}`
    );
    imgEle.onload = () => {
      const s = imgEle.width / imgEle.height;
      const ratio = BiPlatformIcon.getScaleRatio(this.style.contentSize);
      const size = this.fixedFontSize;
      let w;
      let h;
      if (s > 1.0) {
        w = size * s * ratio;
        h = size * ratio;
      } else {
        w = size * ratio;
        h = (size / s) * ratio;
      }
      // 根据尺寸重新修改内嵌图标宽高
      BiPlatformIcon.setCssStyle(imgEle, {
        width: `${w}px`,
        height: `${h}px`
      });

      this.dispatchEvent({
        dom: imgEle,
        ...drawContentEndEvent
      });
    };
  }

  drawContentEnd(e) {
    this.updateReferenceLength();
    this.setContentOffset(e.dom);
  }

  // 调整文字/内嵌图标相对icon自身偏移
  setContentOffset($dom) {
    const ratio = BiPlatformIcon.getScaleRatio(
      this.style.contentType === 'text' ? this.style.fontSize : this.style.contentSize
    );
    const iconContainer = this.CSS3DObject.element.querySelector('.icon-container');

    const w = iconContainer.clientWidth;
    const h = iconContainer.clientHeight;
    const domW = $dom.clientWidth;
    const domH = $dom.clientHeight;

    const { contentOffsetX } = this.style;
    const { contentOffsetY } = this.style;

    const offsetX = contentOffsetX * this.referenceLength * ratio;
    const offsetY = contentOffsetY * this.referenceLength * ratio;
    BiPlatformIcon.setCssStyle($dom, {
      left: `${w / 2 - domW / 2 + offsetX}px`,
      bottom: `${h / 2 - domH / 2 + offsetY}px`
    });
  }

  updateReferenceLength() {
    const iconBackground = this.CSS3DObject.element.querySelector(iconClass);
    // if (!this.fixedSizeFlag) {
    //   const backgroundRect = iconBackground.getBoundingClientRect();
    //   h = backgroundRect.height;
    // } else {
    const h = iconBackground.clientHeight;
    // }
    // 参照长度
    // const fontSize = (this.fixedSizeFlag ? this.fixedFontSize : this.realFontSize) * ratio;
    this.referenceLength = h / 1.65;
  }

  updateIcon() {
    const iconBackground = this.CSS3DObject.element.querySelector(iconClass);
    if (iconBackground) {
      let size = this.realSize;
      if (this.fixedSizeFlag) size = this.fixedSize;

      const aspect = iconBackground.width / iconBackground.height || 1.0;
      iconBackground.width = size * aspect;
      iconBackground.height = size;
    }
  }

  update() {
    const biData = this.BIData;
    this.setStyle(biData);
    // 根据BI配置初始化icon
    const iconContainer = this.CSS3DObject.element.querySelector('.icon-container');
    BiPlatformIcon.setCssStyle(iconContainer, {
      width: `${this.fixedSizeFlag ? this.fixedSize : this.realSize}px`,
      height: `${this.fixedSizeFlag ? this.fixedSize : this.realSize}px`
    });

    this.updateIcon();
    this.updateContent();
  }

  // 限制输入的文字/内嵌图标尺寸为3-20
  static getScaleRatio(size) {
    return (MathUtils.clamp(size, 3.0, 20.0) - 5.0) * 0.15 + 1.0;
  }

  static setCssStyle(dom, opts) {
    const element = dom;
    Object.keys(opts).forEach(key => {
      element.style[key] = opts[key];
    });
  }

  // 是否固定大小
  get fixedSizeFlag() {
    return this.style.fixedSizeFlag;
  }

  get CSS3DObject() {
    if (this.CSS3dBoard) return this.CSS3dBoard.entities[0];
    return undefined;
  }
}

export default BiPlatformIcon;
