import IconNode from './icon/IconNode';

export default class TwinPanelIconNode extends IconNode {
  static type = 'TwinPanelIcon';

  constructor(...args) {
    super(...args);
    this.isTwinPanelIconNode = true;
    this.wrapperPointStyleList = [
      { direction: 'top-left', transform: 'translate(-50%, -50%)', cursor: 'nw-resize' },
      { direction: 'top', transform: 'translate(-50%, -50%)', cursor: 'n-resize' },
      { direction: 'top-right', transform: 'translate(50%, -50%)', cursor: 'ne-resize' },
      { direction: 'left', transform: 'translate(-50%, -50%)', cursor: 'w-resize' },
      { direction: 'right', transform: 'translate(50%, -50%)', cursor: 'e-resize' },
      { direction: 'bottom-left', transform: 'translate(-50%, 50%)', cursor: 'sw-resize' },
      { direction: 'bottom', transform: 'translate(-50%, 50%)', cursor: 's-resize' },
      { direction: 'bottom-right', transform: 'translate(50%, 50%)', cursor: 'se-resize' }
    ];
  }

  // 创建图标容器
  createIconContainer() {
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
      <img class='icon-background' src="" style='width: ${this.width}px;height: ${this.height}px'>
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
        // const size = scope.overallSize;
        // const aspect = iconBack.naturalWidth / iconBack.naturalHeight || 1.0;

        // scope.setCssStyle(iconBack, {
        //   width: `${size * aspect}px`,
        //   height: `${size}px`
        // });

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

  // 创建图标内容
  createElenemt() {
    let element;
    if (this.iconDisplayType !== 'dom') {
      element = this.createIconContainer();

      // setTimeout(() => {
      //   this.setCssStyle(this.backgroundElement, {
      //     width: `${this.width}px`,
      //     height: `${this.height}px`
      //   });
      // }, 300);
      // setTimeout(() => {
      //   // 拖拽点
      //   this.addWrapper(element);
      // }, 500);
      return element;
    }

    element = document.createElement('div');
    // document.addEventListener('DOMContentLoaded', () => {
    this._backgroundLoadEnd = false;
    // const container = document.querySelector(`[id="${this.componentId?.[0]}"]`);
    const container = this.componentDom;
    if (container) {
      container.style.top = '0';
      container.style.left = '0';
      // container.style.transform = 'translate(-50%, -50%)';
      if (this.center === 'bottom') {
        container.style.transform = 'translate(-50%, -100%)';
      } else if (this.center === 'center') {
        container.style.transform = 'translate(-50%, -50%)';
      }
      element.appendChild(container);
    }
    // });
    return element;
  }

  // 添加六个拖拽点
  addWrapper() {
    if (!this.css3d) return;
    const { element } = this.css3d;
    const scope = this;
    const iconContainer = element.querySelector('.icon-container');
    const iconBackground = element.querySelector('.icon-background');
    const container = document.createElement('div');
    container.className = 'wrapper-container';
    container.style.position = 'absolute';
    container.style.top = 0;
    container.style.width = '100%';
    container.style.height = '100%';
    container.innerHTML = `
        <div style="position:relative;width:100%;height:100%;">
        <div class="wrapper-label" style="position:absolute; top:50%; left:50%; transform: translate(-50%, -50%)">正面</div>
        <div class="wrapper-point" style="position:absolute; top:0; left:0;"></div>
        <div class="wrapper-point" style="position:absolute; top:0; left:50%;"></div>
        <div class="wrapper-point" style="position:absolute; top:0; right:0;"></div>
        <div class="wrapper-point" style="position:absolute; top:50%; left:0;"></div>
        <div class="wrapper-point" style="position:absolute; top:50%; right:0;"></div>
        <div class="wrapper-point" style="position:absolute; bottom:0; left:0;"></div>
        <div class="wrapper-point" style="position:absolute; bottom:0; left:50%;"></div>
        <div class="wrapper-point" style="position:absolute; bottom:0; right:0;"></div>
        </div>
        `;
    this.iconBackground = iconBackground;
    this.rangeMove = (e, position) => {
      // 移动的方向
      let x;
      let y;
      // 移动的位置
      let xp;
      let yp;
      // 移动的正负
      let xc;
      let yc;
      this.rangeActive = true;
      this.moveActive = true;
      this.step = 1;
      let disX = e.clientX;
      let disY = e.clientY;

      document.onmousemove = event => {
        this.moveActive = true;
        switch (position) {
          case 'right':
            x = true;
            y = false;
            break;
          case 'left':
            x = true;
            xp = true;
            xc = true;
            y = false;
            break;
          case 'top':
            x = false;
            y = true;
            yp = true;
            yc = true;
            break;
          case 'bottom':
            x = false;
            y = true;
            break;
          case 'bottom-right':
            x = true;
            y = true;
            break;
          case 'bottom-left':
            x = true;
            y = true;
            xp = true;
            xc = true;
            break;
          case 'top-right':
            x = true;
            y = true;
            yp = true;
            yc = true;
            break;
          case 'top-left':
            x = true;
            y = true;
            xp = true;
            xc = true;
            yp = true;
            yc = true;
            break;
          default:
            break;
        }
        const left = event.clientX - disX;
        const top = event.clientY - disY;
        disX = event.clientX;
        disY = event.clientY;
        if (x) {
          let calc = left * this.step;
          if (xc) calc = -calc;
          if (xp) this.baseLeft -= calc;
          const w = iconBackground.offsetWidth + calc;
          iconBackground.style.width = `${w}px`;
          this.baseWidth = w;
        }
        if (y) {
          let calc = top * this.step;
          if (yc) calc = -calc;
          if (yp) this.baseTop -= calc;
          const h = iconBackground.offsetHeight + calc;
          iconBackground.style.height = `${h}px`;
          this.baseHeight = h;
        }
      };
      document.onmouseup = () => {
        const getNumFromStr = str => {
          return str.replace(/px$/, '');
        };
        this.emitIconSizeChangedEvent({
          width: getNumFromStr(this.iconBackground.style.width),
          height: getNumFromStr(this.iconBackground.style.height),
          id: this.userData.__pId
        });
        document.onmousemove = null;
        document.onmouseup = null;
      };
    };
    const draggableDivs = container.querySelectorAll('.wrapper-point');
    draggableDivs.forEach((el, index) => {
      const { direction, transform, cursor } = this.wrapperPointStyleList[index];
      el.style.width = '8px';
      el.style.height = '8px';
      el.style.backgroundColor = '#fff';
      el.style.borderRadius = '50%';
      el.style.cursor = cursor;
      el.style.transform = transform;
      el.style.pointerEvents = 'auto';
      el.style.userSelect = 'none';
      el.addEventListener('mousedown', function (event) {
        scope.rangeMove(event, direction);
      });
    });
    iconContainer.appendChild(container);
  }

  // 移除拖拽点
  removeWrapper() {
    if (!this?.css3d) return;
    const scope = this;
    const container = this.css3d.element.querySelector('.wrapper-container');
    const draggableDivs = container.querySelectorAll('.wrapper-point');
    // 移除事件监听
    draggableDivs.forEach((div, index) => {
      const { direction } = this.wrapperPointStyleList[index];
      div.removeEventListener('mousedown', function (event) {
        scope.rangeMove(event, direction);
      });
    });
    if (container) container.remove();
  }
}
