/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-03 09:39:33
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-10 16:21:59
 */

import { PlaneGeometry, ShaderMaterial, AdditiveBlending, DoubleSide, Mesh, Vector3 } from 'three';
import Eventable from '../Util/eventAble';
import DestroyAble from '../Util/destroyAble';
import DefineReactive from '../Util/defineReactive';

/**
 * @description 基础要素类
 * @returns {Entity} 返回基础要素
 * @version 1.0.0
 */
class Entity extends DestroyAble(Eventable(DefineReactive)) {
  constructor(id, options) {
    if (!options) {
      throw new Error('Invalid options when creating entity.');
    }
    if (!options.geometryType) {
      throw new Error('Invalid geometryType when creating entity.');
    }
    super();
    const baseOpt = {
      name: 'entity',
      id: null,
      show: !0,
      rotation: new Vector3(0, 0, 0),
      position: new Vector3(0, 0, 0),
      scale: new Vector3(1, 1, 1),
      renderOrder: 1,
      layers: 0,
      withEntryAni: !0,
      fog: !1,
      click: null,
      hover: null
    };
    this.id = id;
    this.opt = { ...baseOpt, ...options };
    this.name = this.opt.name;
    this.show = this.opt.show;
    this.rotation = this.opt.rotation;
    this.position = this.opt.position;
    this.scale = this.opt.scathis.opte;
    this.renderOrder = this.opt.renderOrder;
    this.fog = this.opt.fog;
    this.click = this.opt.click;
    this.hover = this.opt.hover;
    this.userData = this.opt.userData;
    this.layers = this.opt.layers;
    this.withEntryAni = this.opt.withEntryAni;
    this.entities = [];
    this.entityIds = [];
    this.featureExtends = [];
    this.loadComplete = null;
    this.addPropertyListener('show', this.showChange.bind(this));
    this.addPropertyListener('click', this.clickChange.bind(this));
    this.addPropertyListener('hover', this.hoverChange.bind(this));
    this.addPropertyListener('scale', this.scaleChange.bind(this));
    this.addPropertyListener('color', this.colorChange.bind(this));
    this.addPropertyListener('opacity', this.opacityChange.bind(this));
    this.addPropertyListener('rotation', this.rotationChange.bind(this));
    this.addPropertyListener('position', this.positionChange.bind(this));
    this.addPropertyListener('renderOrder', this.renderOrderChange.bind(this));
  }

  showChange() {
    if (this.entities.length > 0) {
      for (let e = 0, t = this.entities.length; e < t; e++) {
        this.entities[e].visible = this.show;
      }
    }
  }

  clickChange() {
    if (this.entities.length > 0) {
      for (let e = 0, t = this.entities.length; e < t; e++) {
        this.entities[e].click = this.click;
      }
    }
  }

  hoverChange() {
    if (this.entities.length > 0) {
      for (let e = 0, t = this.entities.length; e < t; e++) {
        this.entities[e].hover = this.hover;
      }
    }
  }

  scaleChange() {}

  colorChange() {}

  opacityChange() {}

  rotationChange() {}

  positionChange() {}

  renderOrderChange() {}

  /**
   * *
   *
   * @description 创建网格对象
   * @param {Vector3} target -空间坐标点
   */
  lookAt(target) {
    this.entities[0].lookAt(new Vector3(target.x, target.y, target.z));
  }

  /**
   **
   *
   * @description 创建网格对象
   * @param options - 参数
   * @returns {Mesh}返回网格对象
   */
  createEntity(options) {
    const { uniforms, vertexShader: vs, fragmentShader: fs } = options;
    const geometry = this.createGemetry(options);
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: vs,
      fragmentShader: fs,
      blending: AdditiveBlending,
      transparent: !0,
      depthWrite: !1,
      depthTest: !0,
      side: DoubleSide
      // fog: this.fog
    });
    const n = new Mesh(geometry, material);
    n.id = this.id;
    return n;
  }

  /**
   **
   *
   * @description 创建几何要素
   * @param options - 几何要素参数
   * @returns {geometry}传入了坐标信息的几何要素
   */
  createGemetry(options) {
    let geometry = null;
    switch (this.geometryType) {
      case 'point':
        geometry = new PlaneGeometry(options.radius, options.radius, 2);
        break;
      //  case'line':
      //  break;
      //   case 'polyline':
      //     break;
      //   case 'polygon':
      //     break;
      case 'face':
        geometry = new PlaneGeometry(options.width, options.height, 2);
        break;
      default:
        break;
    }
    return geometry;
  }
}

export default Entity;
