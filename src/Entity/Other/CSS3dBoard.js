/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-07-15 16:42:04
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-07-20 18:13:21
 * @FilePath: \ftthree\src\Entity\Other\CSS3dBoard.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer';
import Entity from '../entity';
import { extend } from '../../Util/common';
import { getTargetAndDistance } from '../../MapUtils/zoomLevel';

class CSS3dBoard extends Entity {
  /**
   * @description css3d窗口渲染
   * @param {*} options - 参数
   * @param {string} options.name - css3d窗口名称
   * @param {boolean} options.faceCamera - 是否永远面向相机
   * @param {string} options.innerHTML - 插入html文本内容
   * @param {string} options.className - 类名称
   * @param {Array} options.scale - css3d比例大小
   * @param {boolean} options.show - 是否显示
   * @param {string} options.pointerEvents - 元素是否对指针事件做出反应
   * @param {number} options.renderOrder - 元素渲染层级
   * @param {Array} options.position - 元素坐标
   * @param {number} options.height - 元素高度
   * @param {number} options.text - 元素文本内容
   * @param {number} options.click - 元素点击事件
   * @param {boolean} options.isZoom - 是否缩放
   * @param {boolean} options.zoomOptions - 缩放参数
   * @param {number} options.zoomOptions.ascale - 缩放比例
   * @param {number} options.zoomOptions.visibleZoom - 可见层级
   */
  constructor(options) {
    const baseOpt = {
      name: 'css3dObject',
      faceCamera: false,
      innerHTML: ` `,
      className: '',
      scale: [1, 1, 1],
      show: true,
      pointerEvents: 'none',
      renderOrder: 20,
      position: [0, 0, 0],
      height: 50,
      text: '', // 文本内容
      click: e => {
        console.log('选中该css3d对象', e);
      },
      isZoom: false,
      zoomOptions: {
        ascale: 0.66,
        visibleZoom: 13.8
      }
    };
    const curOpt = { ...baseOpt, ...options };
    super('11234422', curOpt);
    extend(this, curOpt);
    this.addEventListener('entity_add', () => {
      this.add();
    });
    this.addEventListener('entity_remove', () => {
      this.remove();
    });
  }

  add() {
    this.name += this.createUuid();
    const element = document.createElement('div');
    element.className = this.className;
    element.style.height = `${this.height}px`;
    element.innerHTML = this.innerHTML;

    const css3d = new CSS3DObject(element);
    css3d.scale.set(...this.scale);
    css3d.position.set(...this.position);
    css3d.element.style.pointerEvents = this.pointerEvents;
    css3d.element.style.visibility = this.show ? 'visible' : 'hidden';
    css3d.renderOrder = this.renderOrder;
    css3d.board = this.text; // 文本内容
    css3d.element.addEventListener('click', event => {
      this.click(event);
    }); // 绑定css3d的点击事件
    // css3d 的滚轮事件，需要传递到地图，以免无法缩放
    css3d.element.addEventListener('mousewheel', event => {
      const wheelEvent = new WheelEvent('wheel', { deltaY: event.deltaY });
      this.viewer.canvas.dispatchEvent(wheelEvent);
    });
    // 阻止事件冒泡;
    css3d.element.addEventListener('contextmenu', event => {
      event.preventDefault();
    });
    this.entities.push(css3d);
    this.viewer.scene.add(css3d);
    if (this.isZoom) {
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
