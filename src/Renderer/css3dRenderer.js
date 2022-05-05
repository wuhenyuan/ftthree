/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-04-13 16:13:36
 * @LastEditors: xjh
 * @LastEditTime: 2022-04-13 16:36:26
 */
import { CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer';

/**
 * @description:
 * @param {*}
 * @returns {*}
 * @author: xjh
 */
class FTCSS3DRenderer {
  constructor(option) {
    this.option = { ...option };
    const render = this.initCssRenderer();
    return render;
  }

  initCssRenderer() {
    const { canvas, scene, camera } = this.option;
    const renderer = new CSS3DRenderer();
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = 0;
    renderer.domElement.style.pointerEvents = 'none';
    canvas.appendChild(renderer.domElement);
    renderer.render(scene, camera);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    window.onresize = () => {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
      renderer.render(scene, camera);
    };
    return renderer;
  }
}
export default FTCSS3DRenderer;
