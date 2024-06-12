import {
  Mesh,
  Vector3,
  Clock,
  PlaneGeometry,
  MeshBasicMaterial,
  AdditiveBlending,
  TextureLoader,
  MeshLambertMaterial,
  PointLight,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  PointsMaterial,
  Points,
  Box3,
  BufferAttribute,
  RGBAFormat
} from 'three';
import BaseNode from '../BaseNode';
import lightSpot from '../../../assets/texture/lightSpot1.png';

export default class RiseCloudNode extends BaseNode {
  static type = 'RiseCloud';

  constructor(options) {
    const baseOpt = {
      name: 'riseCloud',
      position: [0, 0, 0],
      count: 400,
      bounds: [-200, -200, 200, 200],
      maxHeight: 100,
      minHeight: 0,
      scale: 0.5,
      speed: 10,
      // 默认的图片路径
      url: lightSpot,
      renderOrder: 1,
      color: 'rgba(43, 76, 145, 1)'
    };
    const curOpt = { ...baseOpt, ...options };
    super(curOpt);
    this.isEntityNode = true; // 标识
    this.url = curOpt.url;
    this._entities = [];
  }

  createPoint(typeNum) {
    this.geometrys = this.createGeometry(0xcccccc, typeNum);
    const materials = this.createMaterial(lightSpot, typeNum);
    // 点云
    const clouds = [];
    for (let i = 0; i < typeNum; i++) {
      const points = new Points(this.geometrys[i], materials[i]);
      clouds.push(points);
      this.add(points);
    }
  }

  createGeometry(colorAttr, typeNum) {
    // 通过自定义几何体设置粒子位置
    const geoms = [];
    for (let k = 0; k < typeNum; k++) {
      const geometry = new BufferGeometry();
      const vertices = [];
      this.positions = [];
      const colors = [];
      const velocities = [];
      for (let i = 0; i < this.count; i++) {
        vertices.push(
          this._position[0] + Math.random() * this.area - this.area / 2,
          this._position[1] + Math.random() * this.area,
          this._position[2] + Math.random() * this.area - this.area / 2
        );
        velocities.push(Math.random() - 0.5 / 3, this.speed + Math.random() / 5);

        // 颜色随机明暗度
        const color = new Color(colorAttr);
        const asHSL = {};
        color.getHSL(asHSL);
        color.setHSL(asHSL.h, asHSL.s, asHSL.l * Math.random());
        colors.push(color.r, color.g, color.b);
      }
      this.positions = vertices;
      geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
      geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
      geometry.setAttribute('velocity', new Float32BufferAttribute(velocities, 2)); // xy两个方向上的偏移量
      geoms.push(geometry);
    }

    return geoms;
  }

  createMaterial(texturePath, typeNum) {
    // 使用图片纹理材质
    const materials = [];
    for (let i = 0; i < typeNum; i++) {
      const texture = new TextureLoader().load(lightSpot);
      const material = new PointsMaterial({
        size: this.size,
        map: texture, // 纹理
        transparent: true, // 透明
        opacity: 0.6, // 透明度
        depthTest: false, // 可以去掉texture的黑色背景
        blending: AdditiveBlending, // 融合模式
        sizeAttenuation: this.sizeAttenuation // 粒子远小近大
      });
      materials.push(material);
    }
    return materials;
  }





}
