import {
  Vector3,
  Shape,
  ShapeGeometry,
  MeshPhongMaterial,
  Mesh,
  Vector2,
  Float32BufferAttribute,
  Color,
  DoubleSide,
  BufferGeometry,
  AdditiveBlending,
  MeshBasicMaterial
} from 'three';
import { MeshLine, MeshLineMaterial } from 'three.meshline';
import BaseNode from '../BaseNode';

export default class PolygonNode extends BaseNode {
  static type = 'PolygonFace';

  constructor(...args) {
    super(...args);
    this.isPolygonNode = true;
    this.isEntityNode = true;
    this.face = null;
    this.borderLine = null;
    window.faceNode = this;
  }

  get face() {
    return this._face;
  }

  set face(value) {
    this._face = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
  }

  get borderLine() {
    return this._borderLine;
  }

  set borderLine(value) {
    this._borderLine = value;
    if (value) {
      this.add(value);
    }
  }

  get path() {
    return this._path;
  }

  set path(value) {
    this._path = [];
    for (let i = 0; i < value.length / 3; i++) {
      this._path.push(new Vector3(value[i * 3], value[i * 3 + 1], value[i * 3 + 2]));
    }
    // 当 path 设置时，创建边框线条
  }

  /**
   * 序列化方法
   */
  serialize() {}

  /**
   * 反序列化方法
   */
  deserialize(data) {
    super.deserialize(data);
  }

  applyUV(geometry) {
    geometry.computeBoundingBox();

    const { min, max } = geometry.boundingBox;
    const size = new Vector3().subVectors(max, min);

    const uv = [];

    for (let i = 0; i < geometry.attributes.position.count; i++) {
      const x = geometry.attributes.position.getX(i);
      const y = geometry.attributes.position.getY(i);
      // 映射到 [0,1]
      uv.push((x - min.x) / size.x, (y - min.y) / size.y);
    }

    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  }

  /**
   * 创建顶面几何体
   */
  createFaceGeometry() {
    const list = [];
    this.path.forEach(pos => {
      list.push(new Vector2(pos.x, pos.z));
    });
    const shape = new Shape(list);
    const geometry = new ShapeGeometry(shape);

    // uvs.push(0, 0);

    // geometry.setAttribute('uv', new Float32BufferAttribute(new Float32Array(uvs), 2));/
    // geometry.getAttribute('uv').needsUpdate = true;

    this.applyUV(geometry);
    return geometry;
  }

  /**
   * 创建边框线条
   */
  createBorderLine(data) {
    if (!this._path || this._path.length < 3) return;
    const { borderStyle, borderColor, borderGrow, borderWidth } = data;
    // 创建 MeshLine
    const line = new MeshLine();
    // line.setPoints(this._path);
    const geometry = new BufferGeometry().setFromPoints(this._path);
    line.setGeometry(geometry);

    const _style = borderStyle === 'none' ? 0 : 0.01;
    // 自定义 Shader，做虚线流动
    const material = new MeshLineMaterial({
      name: 'lineMaterial',
      useMap: false,
      dashed: true,
      lineWidth: borderWidth, // 宽度
      color: new Color(borderColor),
      transparent: true,
      depthTest: false,
      // blending: AdditiveBlending,
      dashArray: _style, // 每个虚线片段长度
      dashOffset: 0.0, // 偏移（动画时更新）
      dashRatio: 0.5, // 空隙比例
      sizeAttenuation: true
    });
    const mesh = new Mesh(line, material);
    this.lineMaterial = material;
    this.borderline = mesh;
    this.add(mesh);
    if (borderStyle === 'none') {
      this.borderline.visible = false;
    }
  }

  /**
   * 创建顶面 mesh
   * @param {number} facePosition - 顶面位置 top 1 bottom -1
   * @param {string} color - 颜色
   * @param {number} faceOpacity - 透明度
   * @param {Texture} faceMap - 纹理
   * @param {Texture} faceAlphaMap - alpha 纹理
   * @param {number} repeat - 纹理重复
   * @param {Array} scale - 缩放
   */
  createFace({
    facePosition,
    color,
    faceOpacity = 0.3,
    faceMap,
    faceAlphaMap,
    repeat,
    scale,
    path
  }) {
    if (faceMap) {
      faceMap.repeat.set(repeat || 1, Math.abs(repeat) || 1);
    }

    const material = new MeshBasicMaterial({
      name: 'fillMaterial',
      transparent: true,
      fog: true,
      color: new Color(color),
      opacity: faceOpacity,
      side: DoubleSide,
      depthWrite: false,
      depthTest: false,
      map: faceMap,
      alphaMap: faceAlphaMap
    });

    this.path = path;
    const geometry = this.createFaceGeometry();
    const face = new Mesh(geometry, material);
    face.name = 'polygonFace';

    // 设置高度（顶/底）
    face.position.set(0, facePosition === 1 ? scale?.[1] || 1 : 0, 0);
    face.rotateX(Math.PI / 2);
    face.scale.set(...(scale || [1, 1, 1]));

    this.face = face;

    // 更新边框线条的位置和缩放
    if (this.borderLine) {
      this.borderLine.position.set(0, 0, 0);
      this.borderLine.scale.set(...(scale || [1, 1, 1]));
    }
  }
}
