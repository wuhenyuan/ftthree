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
// import { MeshLine, MeshLineMaterial } from 'three.meshline';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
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

    const uvs = [];
    if (geometry.attributes.position.count === 4) {
      // 调整shape的uv方向
      uvs.push(0, 1);
      uvs.push(1, 1);
      uvs.push(1, 0);
      uvs.push(0, 0);
    } else {
      for (let i = 0; i < geometry.attributes.position.count; i++) {
        const x = geometry.attributes.position.getX(i);
        const y = geometry.attributes.position.getY(i);
        // 映射到 [0,1]

        uvs.push((x - min.x) / size.x, (y - min.y) / size.y);
      }
    }

    geometry.setAttribute('uv', new Float32BufferAttribute(new Float32Array(uvs), 2));
    geometry.getAttribute('uv').needsUpdate = true;
    // geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  }

  /**
   * 创建顶面几何体
   */
  createFaceGeometry() {
    if (!this._path || this._path.length < 3) {
      this.ignoreRaycast = true;
      const geometry = new BufferGeometry();
      // geometry.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
      return geometry;
    }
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
    for (let i = 0; i < this.path.length; i++) {
      const pos = this.path[i];
      const positoin = geometry.attributes.position.array;
      const y = positoin[i * 3 + 1];
      positoin[i * 3 + 1] = pos.y;
      positoin[i * 3 + 2] = y;
    }
    geometry.attributes.position.needsUpdate = true;
    return geometry;
  }

  /**
   * 创建边框线条 mesh-line实现
   */
  // createBorderLine(data) {
  //   if (!this._path || this._path.length < 3) return;
  //   const { borderStyle, borderColor, borderGrow, borderWidth } = data;
  //   // 创建 MeshLine
  //   const line = new MeshLine();
  //   // line.setPoints(this._path);
  //   const geometry = new BufferGeometry().setFromPoints(this._path);
  //   line.setGeometry(geometry);

  //   const _style = borderStyle === 'none' ? 0 : 0.01;
  //   // 自定义 Shader，做虚线流动
  //   const material = new MeshLineMaterial({
  //     name: 'lineMaterial',
  //     useMap: false,
  //     dashed: true,
  //     lineWidth: borderWidth, // 宽度
  //     color: new Color(borderColor),
  //     transparent: true,
  //     depthTest: false,
  //     // blending: AdditiveBlending,
  //     dashArray: _style, // 每个虚线片段长度
  //     dashOffset: 0.0, // 偏移（动画时更新）
  //     dashRatio: 0.5, // 空隙比例
  //     sizeAttenuation: true
  //   });
  //   const mesh = new Mesh(line, material);
  //   this.lineMaterial = material;
  //   this.borderline = mesh;
  //   this.add(mesh);
  //   if (borderStyle === 'none') {
  //     this.borderline.visible = false;
  //   }
  // }

  /**
   * 创建边框线条 fatline实现
   */
  createBorderLine(data) {
    if (!this._path || this._path.length < 3) return;
    const { borderStyle, borderColor, borderWidth, borderOpacity, dashSize } = data;

    // 转换为 positions 数组
    const positions = [];
    this._path.forEach(p => {
      positions.push(p.x, p.y, p.z);
    });

    // 使用 LineGeometry（支持宽度）
    const geometry = new LineGeometry();
    geometry.setPositions(positions);

    // 定义材质
    const material = new LineMaterial({
      color: new Color(borderColor).getHex(),
      linewidth: borderWidth, // 像素宽度（不是世界单位）
      dashed: borderStyle === 'dashed',
      // dashed: false,
      transparent: true,
      depthTest: false,
      worldUnits: false,
      alphaToCoverage: true,
      opacity: borderOpacity
      // blending: AdditiveBlending,
    });

    // 这里的 dashSize, gapSize 替代 meshline 的 dashArray / dashRatio
    if (borderStyle !== 'none') {
      // material.dashed = true;
      material.dashSize = dashSize; // 虚线段长度
      material.gapSize = dashSize; // 空隙长度
    }

    // material.dashOffset = 0;
    // 创建 Line2（必须用 Line2，而不是普通 Line）
    const line = new Line2(geometry, material);
    line.computeLineDistances(); // 让虚线生效
    this.lineMaterial = material;
    this.borderline = line;
    this.add(line);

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
    // face.position.set(0, facePosition === 1 ? scale?.[1] || 1 : 0, 0);
    // face.position.set(0, 80, 0);
    // face.rotateX(Math.PI / 2);
    face.scale.set(...(scale || [1, 1, 1]));
    this.face = face;

    // 更新边框线条的位置和缩放
    if (this.borderLine) {
      this.borderLine.position.set(0, 0, 0);
      this.borderLine.scale.set(...(scale || [1, 1, 1]));
    }
  }
}
