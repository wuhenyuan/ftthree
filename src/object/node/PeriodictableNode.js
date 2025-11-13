import { Object3D } from 'three';
import BaseNode from './BaseNode';
import TWEEN from '@tweenjs/tween.js';
import { CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer';

export default class PeriodictableNode extends BaseNode {
  static type = 'Periodictable';

  constructor() {
    super();
    this.isEntityNode = true; // 标识
    this._hasDom = true; // 含有 CSS3D 元素，参与按需渲染
    this.images = [
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg'
    ];
    this.images = [
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg',
      'http://10.0.3.243:60034/version-test/assets/publicResource/publicModel/modelImage/2006/43374951-ec9a-453d-b4a5-ada54935d478.jpg'
    ];
    // this.rows = 6 + (this.data.length % 6 > 0 ? 1 : 0);
    // this.columns = this.data.length / this.rows;
    this.rows = 1;
    this.columns = Math.ceil(this.images.length / this.rows);
    this.objects = [];
    this.targets = { table: [], sphere: [], helix: [], grid: [] };
    this.offsetX = 0;
    this.offsetY = 0;
    this.imageWidth = 50;
    this.imageHeight = 50;
    this.duration = 2000;
    this.columnSpace = 140;
    this.rowSpace = 180;
    this.init();
  }
  init() {
    this.dispose();
    // table
    for (let i = 0; i < this.images.length; i++) {
      const element = document.createElement('div');
      element.className = 'element';
      // element.style.backgroundColor = 'rgba(0,127,127,' + (Math.random() * 0.5 + 0.25) + ')';
      element.style.background = `url(${this.images[i]})`;
      element.style.backgroundSize = '100% 100%';
      element.style.opacity = Math.random() * 0.5 + 0.25;
      element.style.width = `${this.imageWidth}px`;
      element.style.height = `${this.imageHeight}px`;
      element.style.pointerEvents = 'none';

      const objectCSS = new CSS3DObject(element);
      objectCSS.position.x = Math.random() * 4000 - 2000;
      objectCSS.position.y = Math.random() * 4000 - 2000;
      objectCSS.position.z = Math.random() * 4000 - 2000;
      this.add(objectCSS);

      this.objects.push(objectCSS);

      const object = new Object3D();
      object.position.x =
        (i / this.rows + 1) * this.columnSpace -
        (this.columns * this.columnSpace) / 2 -
        this.imageWidth +
        this.offsetX;
      object.position.y =
        -(((i % this.rows) + 1) * this.rowSpace) +
        this.rows * (this.rowSpace / 2) +
        this.imageHeight +
        this.offsetY;

      this.targets.table.push(object);
    }

    // 暂时用不上其他类型，先注释掉
    // // sphere
    // const vector = new Vector3();

    // for (let i = 0, l = this.objects.length; i < l; i++) {
    //   const phi = Math.acos(-1 + (2 * i) / l);
    //   const theta = Math.sqrt(l * Math.PI) * phi;

    //   const object = new Object3D();

    //   object.position.setFromSphericalCoords(800, phi, theta);

    //   vector.copy(object.position).multiplyScalar(2);

    //   object.lookAt(vector);

    //   this.targets.sphere.push(object);
    // }

    // // helix
    // for (let i = 0, l = this.objects.length; i < l; i++) {
    //   const theta = i * 0.175 + Math.PI;
    //   const y = -(i * 8) + 450;

    //   const object = new Object3D();

    //   object.position.setFromCylindricalCoords(900, theta, y);

    //   vector.x = object.position.x * 2;
    //   vector.y = object.position.y;
    //   vector.z = object.position.z * 2;

    //   object.lookAt(vector);

    //   this.targets.helix.push(object);
    // }

    // // grid
    // for (let i = 0; i < this.objects.length; i++) {
    //   const object = new Object3D();

    //   object.position.x = (i % 5) * 400 - 800;
    //   object.position.y = -(Math.floor(i / 5) % 5) * 400 + 800;
    //   object.position.z = Math.floor(i / 25) * 1000 - 2000;

    //   this.targets.grid.push(object);
    // }

    // 摆放成表格类型
    this.transform(this.targets.table, this.duration);
  }

  // 从随机点过渡回本身的点位
  transform(targets, duration) {
    TWEEN.removeAll();

    for (let i = 0; i < this.objects.length; i++) {
      const object = this.objects[i];
      const target = targets[i];

      new TWEEN.Tween(object.position)
        .to(
          { x: target.position.x, y: target.position.y, z: target.position.z },
          Math.random() * duration + duration
        )
        .easing(TWEEN.Easing.Exponential.InOut)
        .start();

      new TWEEN.Tween(object.rotation)
        .to(
          { x: target.rotation.x, y: target.rotation.y, z: target.rotation.z },
          Math.random() * duration + duration
        )
        .easing(TWEEN.Easing.Exponential.InOut)
        .start();
    }
  }

  update(data) {
    if (!data) return;
    if (data.name) this.name = data.name;
    if (data.images) this.images = data.images;
    if (data.rows) {
      this.rows = data.rows;
      this.columns = Math.ceil(this.images.length / this.rows);
    }
    this.offsetX = data.offsetX ?? this.offsetX;
    this.offsetY = data.offsetY ?? this.offsetY;
    this.imageWidth = data.imageWidth ?? this.imageWidth;
    this.imageHeight = data.imageHeight ?? this.imageHeight;
    this.duration = data.duration ?? this.duration;
    this.rowSpace = data.rowSpace ?? this.rowSpace;
    this.columnSpace = data.columnSpace ?? this.columnSpace;
    this.init();
  }

  dispose() {
    if (this.objects.length > 0) {
      this.objects.forEach(object => this.remove(object));
      this.objects = [];
      this.targets = { table: [], sphere: [], helix: [], grid: [] };
    }
  }
}
