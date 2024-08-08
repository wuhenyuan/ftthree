import { RepeatWrapping, Vector3, ArrowHelper } from 'three';
import BaseProxy from './BaseProxy';
import { ObjectUtils, BaseUtils } from '../../utils';

export default class OverlayLineProxy extends BaseProxy {
  static type = 'Line';

  constructor(app, params) {
    super(app, params);
    this.isLine = true; // 标识
    this._color = '0x15f0f5';
    this._speed = 0.2;
    this._repeat = 1;
    this._path = [1, 0, 0, -1, 0, 0];
    this._map = null;
    this._opacity = 1;
  }

  get line() {
    return this.node.line;
  }

  get style() {
    return this._style;
  }

  set style(value) {
    this._style = value;
    this.node.style = value;
  }

  /**
   * 加载资源
   *
   * @param map
   * @param type
   */
  async load(map, arrowMap, type = 'map', arrowType = 'arrowType') {
    this[`_${type}`] = map;
    this[`_${arrowType}`] = arrowMap;

    this.texture = await this.app.loader.load(map);
    this.arrowTexture = await this.app.loader.load(arrowMap);
    if (this._removed) {
      // 已被移除
      console.log('_removed');
      return;
    }

    this.texture.wrapS = RepeatWrapping;
    this.texture.wrapT = RepeatWrapping;
    this.texture.anisotropy = 16;
    if (this.node.line) {
      this.node.lineMaterialTop.uniforms.map.value = this.texture;
      this.style[this[`_${type}`]] = map;
    }
    this.arrowTexture.wrapS = RepeatWrapping;
    this.arrowTexture.wrapT = RepeatWrapping;

    if (this.node.line) {
      this.node.arrowMaterial.uniforms.map.value = this.arrowTexture;
      this.style[this[`_${arrowType}`]] = arrowMap;
    }

    // if (this.node.line) {
    //   this.node.planeMaterial.uniforms.map.value = this.arrowTexture;
    //   this.style[this[`_${arrowType}`]] = arrowMap;
    // }
  }

  /**
   * 设置/获取资源路径
   */
  set map(value) {
    if (!value || !this.node) return;
    setTimeout(() => {
      this.load(value);
    });
  }

  get map() {
    return this._map;
  }

  /**
   * 设置/获取道路宽度
   */
  set width(value) {
    this.node.style.width = value;
    this.node.lineMaterialBottom.lineWidth = value;
    this.node.lineGeometryBottom.lineWidth = value;

    this.node.lineGeometryBottom.points = this.node.style.path;

    this.node.lineGeometryTop.lineWidth = value;
    this.node.lineMaterialTop.lineWidth = value;

    this.node.lineGeometryTop.points = this.node.style.path;

    this.node.arrowGeometry.lineWidth = value * 5;
    this.node.arrowMaterial.lineWidth = value * 5;

    const arrowPoints = this.computePointArrowPos(this.node.style.path, value);
    this.node.arrowGeometry.points = arrowPoints || [];

    this.node.arrowMaterial.repeat.set(1, 1);

    this.node.arrowHelper.setLength(value * 3, value * 3, value * 3);
  }

  get width() {
    return this.node.style.width;
  }

  /**
   * 设置/获取速度
   */
  set speed(value) {
    this._speed = value;
    if (this.node.style) this.node.style.speed = value;
  }

  get speed() {
    return this._speed;
  }

  /**
   * 设置/获取弧度数组
   */
  set radius(value) {
    this.node.style.radius = value || [];
    this.node.lineGeometryTop.radius = value || [];
    this.node.lineGeometryBottom.radius = value || [];
    this.node.lineGeometryTop.points = this.node.style.path;
    this.node.lineGeometryBottom.points = this.node.style.path;
  }

  get radius() {
    return this.node.style.radius;
  }

  /**
   * 设置/获取坐标数组
   */
  set path(value) {
    this.node.style.path = value || [];
    this.node.lineGeometryBottom.points = value || [];
    this.node.lineGeometryTop.points = value || [];

    const arrowPoints = this.computePointArrowPos(value, this.node.style.width);

    this.node.arrowGeometry.points = arrowPoints || [];

    this.updateArrowPath(value);
  }

  get path() {
    return this.node.style.path;
  }

  set soildColor(value) {
    if (!this.node.line) return;
    if (value) {
      this.node.arrowHelper.setColor(value);
      this.node.style.soildColor = value;
      this.node.lineMaterialBottom.color.set(value);
    }
  }

  get soildColor() {
    return this.node.style.soildColor;
  }

  set textureColor(value) {
    if (!this.node.line) return;
    if (value) {
      this.node.style.textureColor = value;
      this.node.lineMaterialTop.color.set(value);
    }
  }

  get textureColor() {
    return this.node.style.textureColor;
  }

  /**
   * 设置/获取颜色
   */
  set color(value) {
    if (!this.node.line) return;
    if (value) {
      this.node.arrowHelper.setColor(value);
      this.node.style.color = value;
      this.node.lineMaterialBottom.color.set(value);
    }
  }

  get color() {
    return this.node.style.color;
  }

  /**
   * 设置/获取平铺数量
   */
  set repeat(value) {
    this.node.style.repeat = value;
    this.node.lineMaterialTop.repeat.set(value || 1, 1);
  }

  get repeat() {
    return this.node.style.repeat;
  }

  /**
   * 设置/获取透明度
   */
  set opacity(value) {
    this.node.style.opacity = value;
    this.node.lineMaterialBottom.opacity = value;
  }

  get opacity() {
    return this.node.style.opacity;
  }

  get glow() {
    return this._glow;
  }

  /**
   * @description 设置/获取对象是否泛光
   * @param {boolean} value - 是否泛光
   */
  set glow(value) {
    const _value = BaseUtils.parseBoolean(value);
    if (_value === this._glow || !this.node) return;
    this._glow = value;
    if (!this.app.EffectManager._passes.bloomPass) return;
    if (_value) {
      this.node.traverse(el => {
        if (!el.ignoreTraverse && el.name === 'lineTopMesh') el.layers.enable(1);
      });
    } else {
      this.node.traverse(el => {
        if (!el.ignoreTraverse && el.name === 'lineTopMesh') el.layers.set(0);
      });
    }
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    this.node.lineMaterialBottom.faceCamera = Number(value) || 0;
    this.node.lineGeometryBottom.faceCamera = Number(value) || 0;
    this.node.lineGeometryBottom.points = this.style.path;

    this.node.lineMaterialTop.faceCamera = Number(value) || 0;
    this.node.lineGeometryTop.faceCamera = Number(value) || 0;
    this.node.lineGeometryTop.points = this.style.path;

    this.node.arrowMaterial.faceCamera = Number(value) || 0;
    this.node.arrowGeometry.faceCamera = Number(value) || 0;
    this.node.arrowGeometry.points = this.computePointArrowPos(this.path, this.style.width) || [];
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  /**
   * 获取线路径点
   */
  generatePath() {
    if (this.line && this.line.geometry && this.line.geometry.isMeshLine) {
      const { positions } = this.line.geometry;
      const l = positions.length / 6;
      const path = [];
      for (let i = 0; i < l; i++) {
        path.push(positions[i * 6], positions[i * 6 + 1], positions[i * 6 + 2]);
      }
      ObjectUtils.utilsPathToWorld(path, this.node.position.toArray());

      return path;
    }
    return null;
  }

  computePointArrowPos(points, width) {
    if (points.length < 6) {
      return null;
    }

    const lastPoint = new Vector3(
      points[points.length - 3],
      points[points.length - 2],
      points[points.length - 1]
    );
    const secondLastPoint = new Vector3(
      points[points.length - 6],
      points[points.length - 5],
      points[points.length - 4]
    );

    const direction = new Vector3().subVectors(lastPoint, secondLastPoint).normalize();
    const length = width * 1.249;
    const segmentVertices = new Float32Array([
      lastPoint.x,
      lastPoint.y,
      lastPoint.z,
      lastPoint.x + direction.x * length,
      lastPoint.y + direction.y * length,
      lastPoint.z + direction.z * length
    ]);

    return segmentVertices;
  }

  updateArrowPath(points) {
    if (points.length < 6) {
      this.node.arrowHelper.visible = false;
      return;
    }
    this.node.arrowHelper.visible = true;
    const lastPoint = new Vector3(
      points[points.length - 3],
      points[points.length - 2],
      points[points.length - 1]
    );
    const secondLastPoint = new Vector3(
      points[points.length - 6],
      points[points.length - 5],
      points[points.length - 4]
    );

    const direction = new Vector3().subVectors(lastPoint, secondLastPoint).normalize();
    const length = this.width * 3;

    // this.node.arrowHelper.dispose();
    // this.node.arrowHelper = new ArrowHelper(
    //   direction,
    //   lastPoint,
    //   length,
    //   this.color,
    //   length,
    //   length
    // );
    this.node.arrowHelper.setDirection(direction);
    this.node.arrowHelper.setLength(length, length, length);
    this.node.arrowHelper.position.set(lastPoint.x, lastPoint.y, lastPoint.z);
  }

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  deserialize(data) {
    super.deserialize(data);
  }
}
