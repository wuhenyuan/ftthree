import {
    Object3D,
    Vector2,
} from 'three';
import DomRenderer from './DomRenderer';

export default class Dom extends Object3D {
    constructor(element = document.createElement('div'), domElement) {
      super();

      this.setElement(element, domElement);
  
      this.isDom = true;
  
      this.offsetScreen = new Vector2();
      // todo: 检查remove
      this.addEventListener('removed', () => {
        this.removeChild();
        DomRenderer.dispose();
      });
    }
  
    removeChild() {
      if (
        this.element &&
        this.element instanceof Element &&
        this.element.parentNode !== null
      ) {
        this.element.parentNode.removeChild(this.element);
      }
    }
  
    setElement(element, domElement) {
      if (!element) return;
      if (element === this.element) {
        // eslint-disable-next-line no-unused-expressions
        element.parentNode === null && domElement && domElement.appendChild(element);
        return;
      }
      this.removeChild();
      this.element = element;
  
      this.element.style.position = 'absolute';
      this.element.style.left = '0';
      this.element.style.top = '0';
      this.element.style.userSelect = 'none';
  
      if (this.element._parent && this.element._parent !== this) this.element._parent.element = null;
      this.element._parent = this;
  
      this.domElement = domElement;
      // eslint-disable-next-line no-unused-expressions
      domElement && domElement.appendChild(element);
    }
  
    setOffsetScreen(x, y) {
      this.offsetScreen.set(x, y);
    }
  }