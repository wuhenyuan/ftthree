/*
 * @Author: oyzy
 * @Date: 2021-09-15 14:24:19
 * @LastEditTime: 2021-09-16 16:34:32
 * @LastEditors: xjh
 * @Description:
 * @FilePath: \ftthree\src\Handle\clickHandle.js
 */

import { Raycaster, Vector2 } from 'three';

export default class ClickHandle {
  static initClickEvent(viewer) {
    const { canvas, camera, scene } = viewer;
    const raycaster = new Raycaster();
    const mouse = new Vector2();
    // 监听全局点击事件,通过ray检测选中哪一个object
    canvas.addEventListener(
      'click',
      event => {
        mouse.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
        mouse.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(scene.children);
        if (intersects[0]) {
          const clickEntity = intersects[0].object;
          if (clickEntity && typeof clickEntity.click === 'function') {
            // 添加传递射线相交信息
            clickEntity.click(clickEntity, intersects);
          }
        }
      },
      false
    );
  }
}
