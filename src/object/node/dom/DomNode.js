import Dom from './Dom';
import NodeMixin from '../NodeMixin';
import DomRenderer from './DomRenderer';

export default class DomNode extends NodeMixin(Dom) {
  static nodeName = 'Dom';

  static componentName = 'dom';

  constructor(element, parentElement) {
    super(element, parentElement);

    this.isDomNode = true;

    this.ignoreRaycast = true; // domnode 不允许被选中


    DomRenderer.add(this);
    this.addEventListener('removed', () => {
      DomRenderer.remove(this);
    });
  }

  update(options) {
    super.setOffsetScreen(options.offsetX, options.offsetY);
    super.setElement(options.element, options.domElement);
    // this.onUpdateByControlChange();
  }

  onUpdateByControlChange() {
    // super.onUpdateByControlChange({
    //   scene: this.editor.scene, // 场景
    //   camera: this.editor.camera, // 相机
    //   size: super.getRendererSize(), // 画布尺寸
    // });
  }

  onUpdate() {
    // super.update({
    //   scene: this.editor.scene, // 场景
    //   camera: this.editor.camera, // 相机
      // size: super.getRendererSize() // 画布尺寸
    // });
  }
}
