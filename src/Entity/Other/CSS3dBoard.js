/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-15 16:42:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-11-24 17:52:51
 * @FilePath: \ftthree\src\Entity\Other\CSS3dBoard.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer';
import Entity from '../entity';
import { extend } from '../../Util/common';
import { getTargetAndDistance } from '../../MapUtils/zoomLevel';
// import VerticalOrigin from '../../Viewer/VerticalOrigin';
// import HorizontalOrigin from '../../Viewer/HorizontalOrigin';

class CSS3dBoard extends Entity {
  /**
   * @description css3d窗口渲染
   * @param {object} options - 参数
   * @param {string} options.name - css3d窗口名称
   * @param {boolean} options.faceCamera - 是否永远面向相机
   * @param {Array} options.position - 元素坐标
   * @param {Array} options.scale - css3d比例大小
   * @param {string} options.style - 样式信息
   * @param {string} options.style.className - 自定义的样式名
   * @param {string} options.style.html - html文本
   * @param {number}  options.style.height - 元素高度
  //  * @param {ftthree.HorizontalOrigin}  options.style.horizontalOrigin - 横向方向定位 CENTER,LEFT,RIGHT
  //  * @param {ftthree.VerticalOrigin}  options.style.verticalOrigin - 垂直方向定位 CENTER,BOTTOM, TOP
   * @param {boolean} options.show - 是否显示
   * @param {number} options.renderOrder - 元素渲染层级
   * @param {object} options.attr - 属性信息，可以任意附加属性
   * @param {boolean} options.scaleByDistance - 是否根据层级缩放
   * @param {object} options.zoomOptions - 缩放参数
   * @param {number} options.zoomOptions.ascale - 缩放比例
   * @param {number} options.zoomOptions.visibleZoom - 可见层级
   * @param {boolean} options.pointerEvents - 父元素是否可以鼠标交互，为false可以穿透操作以及缩放地图但无法进行鼠标交互以及触发相关事件
   * @param {Function} options.click - 元素点击事件
   */
  constructor(options) {
    const baseOpt = {
      name: 'css3dObject',
      faceCamera: false,
      position: [0, 0, 0],
      scale: [1, 1, 1],
      style: {
        className: 'css3d',
        html: ` `,
        height: 50,
        width: 50
        // horizontalOrigin: HorizontalOrigin.CENTER, // 横向方向定位
        // verticalOrigin: VerticalOrigin.CENTER // 垂直方向定位
      },
      renderOrder: 20,
      attr: {}, // 属性信息，可以任意附加属性
      show: true,
      scaleByDistance: false,
      zoomOptions: {
        ascale: 0.66,
        visibleZoom: 1
      },
      pointerEvents: false,
      click: e => {
        console.log('选中该css3d对象', e);
      }
    };
    const curOpt = { ...baseOpt, ...options };
    super('11234422', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', info => {
      this.group = info.group;
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.id = this.createUuid();
    const element = document.createElement('div');
    element.className = this.style.className;
    element.style = 'transform-origin:left bottom 0px;width:100%;height:100%;';
    element.style.height = `${this.style.height}px`;
    element.style.width = `${this.style.width}px`;
    element.innerHTML = this.style.html;
    const css3d = new CSS3DObject(element);
    css3d.scale.set(...this.scale);
    css3d.position.set(...this.position);
    // css3d.element.style.pointerEvents = this.pointerEvents ? 'all' : 'none';
    css3d.element.style.pointerEvents = 'none';
    css3d.element.style.visibility = this.show ? 'visible' : 'hidden';
    css3d.renderOrder = this.renderOrder;
    css3d.attr = this.attr; // 附加属性内容
    css3d.element.addEventListener('click', event => {
      this.click(event);
    }); // 绑定css3d的点击事件
    // css3d 的滚轮事件，需要传递到地图，以免无法缩放
    css3d.element.addEventListener('mousewheel', event => {
      const wheelEvent = new WheelEvent('wheel', { deltaY: event.deltaY });
      this.viewer.canvas.dispatchEvent(wheelEvent);
    });
    // 阻止事件冒泡
    css3d.element.addEventListener('contextmenu', event => {
      event.preventDefault();
    });
    this.entities.push(css3d);
    this.viewer.scene.add(css3d);
    if (this.scaleByDistance) {
      const { ascale, visibleZoom } = this.zoomOptions;
      this.getBoardScale(css3d, ascale, visibleZoom);
    }
    this.viewer.animationManager.regist(
      ''.concat(this.name, 'Update_').concat(this.id),
      this.update.bind(this)
    );
  }

  getBoardScale(css3d, ascale, visibleZoom) {
    const obj = css3d;
    const distance = this.viewer.camera.position.distanceTo(obj.position);
    const zoomLevel = getTargetAndDistance(distance);
    if (visibleZoom && visibleZoom > zoomLevel) {
      obj.visible = false;
      return;
    }
    let scale = 0;
    const height = zoomLevel * 1;
    if (zoomLevel >= 1 && zoomLevel < 7) {
      scale = 200 - (zoomLevel - 1) * 10;
    }
    if (zoomLevel >= 7 && zoomLevel <= 11) {
      scale = 150 - (zoomLevel - 1) * 10;
    }
    if (zoomLevel > 11 && zoomLevel <= 18) {
      scale = 50 / 2 ** (zoomLevel - 11);
    }
    if (zoomLevel > 18) {
      scale = 5;
    }
    if (zoomLevel >= 19) {
      scale = 0.01;
    }
    obj.scale.set(scale * ascale, scale * ascale, 1);
    obj.position.setY(height + 10);
  }

  update() {
    if (this.faceCamera) {
      this.entities[0].quaternion.copy(this.viewer.camera.quaternion);
    }
  }

  remove() {
    this.disposeHierarchy(this.entities[0], this.dispose);
    this.viewer.scene.remove(this.entities[0]);
    this.viewer.animationManager.unload(''.concat(this.name, 'Update_').concat(this.id));
  }
}

export default CSS3dBoard;
