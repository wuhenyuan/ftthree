import {
  Vector3,
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  AdditiveBlending,
  DoubleSide,
  Mesh,
  UniformsUtils,
  UniformsLib,
  Shape,
  ShapeGeometry,
  MeshPhongMaterial,
  Vector2,
  Float32BufferAttribute,
  Color
} from 'three';
import BaseNode from './BaseNode';

export default class WallNode extends BaseNode {
  static type = 'WallNode';

  constructor(...args) {
    super(...args);
    this.isWallNode = true;
    this.isEntityNode = true;
    this._wall = null;
  }

  get wall() {
    return this._wall;
  }

  set wall(value) {
    this._wall = value;
    if (value) {
      this.add(value);
      this._isReady = true;
    }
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
    this.updateGeometry();
  }

  /**
   * 设置/获取墙体高度
   */
  set height(value) {
    this._height = value;
    this.updateGeometry();
  }

  get height() {
    return this._height;
  }

  get wallGeometry() {
    return this.wall.geometry;
  }

  set wallGeometry(value) {
    if (this.wall.geometry) this.wall.geometry.dispose();
    this.wall.geometry = value;
  }

  get faceGeometry() {
    return this.face.geometry;
  }

  set faceGeometry(value) {
    if (this.face.geometry) this.face.geometry.dispose();
    this.face.geometry = value;
  }

  get wallMaterial() {
    return this._wallMaterial;
  }

  set wallMaterial(value) {
    this._wallMaterial = value;
  }

  updateGeometry() {
    if (this.wall) {
      this.wallGeometry = this.createGeometry();
      const { image } = this.wall.material.uniforms.map.value;
      this.wall.material.uniforms.repeatX.value =
        this.trailLength / ((this.height / image.height) * image.width);
      if (this.face) this.faceGeometry = this.createFaceGeometry();
    }
  }

  // updateFaceGeometry() {
  //   if (this.face) {
  //     this.wallGeometry = this.createGeometry();
  //     const { image } = this.wall.material.uniforms.map.value;
  //     this.wall.material.uniforms.repeatX.value =
  //       this.trailLength / ((this.height / image.height) * image.width);
  //     if (this.facePosition) this.faceGeometry = this.createFaceGeometry();
  //   }
  // }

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

  createGeometry() {
    const joinLonLat = [];
    const polySub = [];
    this.path.forEach(position => {
      joinLonLat.push(position.x);
      joinLonLat.push(position.z);
    });
    for (let a = joinLonLat, o = 0, s = 0; o < a.length - 2; o += 2, s++) {
      if (o === 0) {
        polySub[0] = Math.sqrt((a[2] - a[0]) * (a[2] - a[0]) + (a[3] - a[1]) * (a[3] - a[1]));
      } else {
        polySub[s] =
          polySub[s - 1] +
          Math.sqrt(
            (a[o + 2] - a[o]) * (a[o + 2] - a[o]) + (a[o + 3] - a[o + 1]) * (a[o + 3] - a[o + 1])
          );
      }
    }
    const distances = [];
    for (let n = joinLonLat, d = 0, c = 0; d < n.length - 2; d += 2, c++) {
      if (d === 0) {
        distances[0] = Math.sqrt((n[2] - n[0]) * (n[2] - n[0]) + (n[3] - n[1]) * (n[3] - n[1]));
      } else {
        distances[c] =
          distances[c - 1] +
          Math.sqrt(
            (n[d + 2] - n[d]) * (n[d + 2] - n[d]) + (n[d + 3] - n[d + 1]) * (n[d + 3] - n[d + 1])
          );
      }
    }

    this.trailLength = distances[distances.length - 1] || 0;

    const pos = [];
    const uvs = [];
    const polylenth = polySub[polySub.length - 1];

    for (let d = 0, u = pos.length, p = uvs.length; d < this.path.length - 1; d++) {
      const pv1 = this.path[d];
      const pv2 = this.path[d + 1];
      const polyPice = polySub[d];

      pos[u++] = pv1.x;
      pos[u++] = 0;
      pos[u++] = pv1.z;
      uvs[p++] = d === 0 ? 0 : polySub[d - 1] / polylenth;
      uvs[p++] = 0;
      pos[u++] = pv2.x;
      pos[u++] = 0;
      pos[u++] = pv2.z;
      uvs[p++] = polyPice / polylenth;
      uvs[p++] = 0;
      pos[u++] = pv1.x;
      pos[u++] = this.height;
      pos[u++] = pv1.z;
      uvs[p++] = d === 0 ? 0 : polySub[d - 1] / polylenth;
      uvs[p++] = 1;
      pos[u++] = pv1.x;
      pos[u++] = this.height;
      pos[u++] = pv1.z;
      uvs[p++] = d === 0 ? 0 : polySub[d - 1] / polylenth;
      uvs[p++] = 1;
      pos[u++] = pv2.x;
      pos[u++] = 0;
      pos[u++] = pv2.z;
      uvs[p++] = polyPice / polylenth;
      uvs[p++] = 0;
      pos[u++] = pv2.x;
      pos[u++] = this.height;
      pos[u++] = pv2.z;
      uvs[p++] = polyPice / polylenth;
      uvs[p++] = 1;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    // 计算边界球体
    geometry.computeBoundingSphere();
    return geometry;
  }

  initMaterial({ uniforms, vertexShader, fragmentShader }) {
    const material = new ShaderMaterial({
      uniforms: UniformsUtils.merge([UniformsLib.fog, uniforms]),
      vertexShader,
      fragmentShader,
      blending: AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      alphaTest: 0.0001,
      side: DoubleSide,
      fog: true
    });

    material.getCurrentMaterial = () => {
      return material;
    };
    return material;
  }

  createFaceGeometry() {
    const list = [];
    this.path.map(pos => {
      list.push(new Vector2(pos.x, pos.z));
    });
    const shape = new Shape(list);
    const geometry = new ShapeGeometry(shape);

    const uvs = [];
    // 调整shape的uv方向
    uvs.push(0, 1);
    uvs.push(1, 1);
    uvs.push(1, 0);
    uvs.push(0, 0);
    geometry.setAttribute('uv', new Float32BufferAttribute(new Float32Array(uvs), 2));
    geometry.getAttribute('uv').needsUpdate = true;

    // const p1 = list[0];
    // const p2 = list[16];
    // const radius = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    // return new CircleGeometry(radius, 32);

    return geometry;
  }

  /**
   * @param {number} facePosition - 围墙类型 top 1 bottom -1 none 0
   * @param {string} color - 颜色
   * @param {number} faceOpacity - 顶部颜色
   * @param {string} faceMap - 顶部纹理
   * @param {number} repeat - xy轴纹理重复方向
   * @param callback
   */
  createFace({
    facePosition,
    color,
    faceOpacity = 0.5,
    faceMap,
    faceAlphaMap,
    repeat,
    callback,
    scale,
    path
  }) {
    faceMap.repeat.set(repeat || 1, Math.abs(repeat) || 1);
    const material = new MeshPhongMaterial({
      name: 'fillMaterial',
      transparent: true,
      fog: true,
      color: new Color(color),
      // emissive: color,
      opacity: faceOpacity,
      side: DoubleSide,
      depthWrite: false,
      depthTest: false,
      map: faceMap,
      alphaMap: faceAlphaMap
      // emissiveIntensity: 1
    });
    this.path = path;
    material.needsUpdate = true;
    const geometry = this.createFaceGeometry();
    const face = new Mesh(geometry, material);
    face.name = 'wallFillFace';

    face.position.set(0, facePosition === 1 ? this.height * (scale?.[1] || 1) : 0, 0);
    face.rotateX(Math.PI / 2);
    face.scale.set(...(scale || [1, 1, 1]));
    this.face = face;
    if (callback) callback();
  }
}
