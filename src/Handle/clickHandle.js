/*
 * @Author: oyzy
 * @Date: 2021-09-15 14:24:19
 * @LastEditTime: 2021-09-16 10:48:51
 * @LastEditors: oyzy
 * @Description:
 * @FilePath: \ftthree\src\Handle\clickHandle.js
 */

import { Raycaster, Vector2 } from 'three';

export default class ClickHandle {

  static initClickEvent(viewer){
    const {canvas,camera,scene} = viewer;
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
        const clickEntity = intersects[0].object;
        if (clickEntity && typeof clickEntity.click === 'function') {
          clickEntity.click(clickEntity);
        }
      },
      false
    );
  }
}
