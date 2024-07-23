import { MeshLine, MeshLineMaterial } from 'three.meshline';
import {
  Mesh,
  Vector2,
  Clock,
  DoubleSide,
  BufferGeometry,
  BufferAttribute,
  Vector3,
  Group
} from 'three';
import OverlayLineNode from '../OverlayLineNode';
// import * as BufferGeometryUtils from 'three/example/jsm/utils/BufferGeometryUtils.js';

export default class FlowLineNode extends OverlayLineNode {
  static type = 'FlowLine';

  /**
   * @description 带箭头流动线
   * @param {string} name - 图层名字
   * @param {...any} args
   * @param {number} speed - 流动速度
   * @param {number} width - 线宽度
   * @param {string} map - 贴图路径
   * @param {string} baseColor - 底线颜色
   * @param {string} emittingColor - 发光颜色
   * @param {boolean} array - 是否显示箭头
   * @param {number} repeatNumber - 发光重复次数
   * @returns
   */
  constructor(...args) {
    super(...args);
    this.isFlowLineNode = true;
    this._spriteline = null;
    this.lineGeometryTop = {};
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

  getTemGeometry(path) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(path), 3));
    return geometry;
  }

  initMaterial(value) {
    console.log('=============value============', value);
    const {
      width,
      polygonOffset,
      polygonOffsetUnits,
      polygonOffsetFactor,
      // color,
      textureColor,
      // eslint-disable-next-line no-shadow
      arrowMap,
      opacity,
      soildColor,
      map
    } = value;

    // const arrowTexture = new TextureLoader().load(arrowMap);
    this.lineMaterialBottom = new MeshLineMaterial({
      useMap: false,
      color: soildColor,
      opacity,
      dashArray: 0,
      dashOffset: 0,
      dashRatio: 0.5,
      lineWidth: width,
      // depthWrite: false,
      depthTest: true,
      transparent: true,
      sizeAttenuation: 1,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });

    this.lineMaterialTop = new MeshLineMaterial({
      map,
      color: textureColor,
      // opacity,
      useMap: true,
      lineWidth: width,
      dashRatio: 0.5,
      transparent: true,
      sizeAttenuation: 1,
      depthTest: true,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });

    this.arrowMaterial = new MeshLineMaterial({
      map: arrowMap,
      // map,
      color: soildColor,
      opacity,
      useMap: true,
      lineWidth: width,
      dashRatio: 0.5,
      opacity:opacity,
      transparent: true,
      sizeAttenuation: 2,
      depthTest: true,
      resolution: this.resolution,
      side: DoubleSide,
      polygonOffset: polygonOffset || 0,
      polygonOffsetUnits: polygonOffsetUnits || 0,
      polygonOffsetFactor: polygonOffsetFactor || 0
    });
  }

  get resolution() {
    return this._resolution;
  }

  set resolution(value) {
    this._resolution = new Vector2(...value);
  }

  get style() {
    return this._style;
  }

  // set style(value) {
  //   this._style = value;

  //   if (!this.line) {
  //     this.initMaterial(value);

  //     const meshLineBottom = new MeshLine();
  //     const meshLineTop = new MeshLine();
  //     const geometry = this.getTemGeometry(value.path);

  //     meshLineBottom.setGeometry(super.getTemGeometry(value.path));
  //     meshLineTop.setGeometry(super.getTemGeometry(value.path));

  //     const lineBottom = new Mesh(meshLineBottom.geometry, this.lineMaterialBottom);
  //     const lineTop = new Mesh(meshLineTop.geometry, this.lineMaterialTop);

  //     this.lineGeometryBottom = lineBottom.geometry;
  //     this.lineGeometryTop = lineTop.geometry;

  //     this.lineMaterialTop.repeat.set(value.repeat, 1);

  //     // 初始创建延伸线条几何体
  //     // this.createArrowGeometry(value.path, value.width);

  //     // 获取线条的最后一个点和倒数第二个点
  //     const points = geometry.attributes.position.array;
  //     // const points = value.path;
  //     const lastPoint = new Vector3(
  //       points[points.length - 3],
  //       points[points.length - 2],
  //       points[points.length - 1]
  //     );
  //     const secondLastPoint = new Vector3(
  //       points[points.length - 6],
  //       points[points.length - 5],
  //       points[points.length - 4]
  //     );

  //     // 计算延伸线条的方向和长度
  //     const direction = new Vector3().subVectors(lastPoint, secondLastPoint).normalize();
  //     const length = value.width * 4; // 延伸线条的长度，稍长于线条宽度

  //     // 创建延伸线条几何体
  //     const segmentGeometry = new BufferGeometry();
  //     const segmentVertices = new Float32Array([
  //       lastPoint.x,
  //       lastPoint.y,
  //       lastPoint.z, // 延伸线条的起点
  //       lastPoint.x + direction.x * length,
  //       lastPoint.y + direction.y * length,
  //       lastPoint.z + direction.z * length // 延伸线条的终点
  //     ]);
  //     segmentGeometry.setAttribute('position', new BufferAttribute(segmentVertices, 3));
  //     segmentGeometry.setIndex([0, 1]);

  //     // 创建 MeshLine 对象
  //     const meshSegment = new MeshLine();
  //     meshSegment.setGeometry(segmentGeometry);
  //     const arrowMesh = new Mesh(meshSegment.geometry, this.arrowMaterial);
  //     this.arrowGeometry = meshSegment.geometry;

  //     // 创建 Group 对象
  //     const lineGroup = new Group();
  //     lineGroup.add(lineBottom);
  //     lineGroup.add(lineTop);
  //     lineGroup.add(arrowMesh);

  //     this.line = lineGroup; // 赋值给 this.line
  //     this._lineGeometry = null; // 不再需要单一的几何体
  //     this.lineMaterial = null; // 不再需要单一的材质

  //     // // 合并模型
  //     // const geometryArray = [
  //     //   this.lineGeometryBottom,
  //     //   this.lineGeometryTop,
  //     //   segmentMesh.geometry
  //     //   // arrowGeometry // 使用箭头的 BufferGeometry
  //     // ];

  //     // const materialArray = [
  //     //   this.lineMaterialBottom,
  //     //   this.lineMaterialTop,
  //     //   this.arrowMaterial
  //     //   // this.lineMaterialTop // 使用箭头的材质
  //     // ];

  //     // const mergedGeometries = BufferGeometryUtils.mergeBufferGeometries(geometryArray, true);
  //     // const singleMergeMesh = new Mesh(mergedGeometries, materialArray);

  //     // this.line = singleMergeMesh; // 赋值给 this.line
  //     // this._lineGeometry = this.line.geometry;
  //     // this.lineMaterial = this.lineMaterialTop;

  //     this.line.clock = new Clock();
  //   }
  // }

  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);

      const meshLineBottom = new MeshLine();
      const meshLineTop = new MeshLine();
      // const geometry = this.getTemGeometry(value.path);

      meshLineBottom.setGeometry(super.getTemGeometry(value.path));
      meshLineTop.setGeometry(super.getTemGeometry(value.path));

      const lineBottom = new Mesh(meshLineBottom.geometry, this.lineMaterialBottom);
      const lineTop = new Mesh(meshLineTop.geometry, this.lineMaterialTop);

      this.lineGeometryBottom = lineBottom.geometry;
      this.lineGeometryTop = lineTop.geometry;

      this.lineMaterialTop.repeat.set(value.repeat, 1);

      // 获取线条的最后一个点和倒数第二个点
      // const points = geometry.attributes.position.array;
      const points = value.path;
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

      // 计算延伸线条的方向和长度
      const direction = new Vector3().subVectors(lastPoint, secondLastPoint).normalize();
      const length = value.width * 4; // 延伸线条的长度，稍长于线条宽度

      // 创建延伸线条几何体
      const segmentGeometry = new BufferGeometry();
      const segmentVertices = new Float32Array([
        lastPoint.x,
        lastPoint.y,
        lastPoint.z, // 延伸线条的起点
        lastPoint.x + direction.x * length,
        lastPoint.y + direction.y * length,
        lastPoint.z + direction.z * length // 延伸线条的终点
      ]);
      segmentGeometry.setAttribute('position', new BufferAttribute(segmentVertices, 3));
      segmentGeometry.setIndex([0, 1]);

      // 创建 MeshLine 对象
      const meshSegment = new MeshLine();
      meshSegment.setGeometry(segmentGeometry);
      const segmentMesh = new Mesh(meshSegment.geometry, this.arrowMaterial);
      this.arrowGeometry = meshSegment.geometry;
      this.arrowMaterial.repeat.set(value.repeat, 1);
      // 创建 Group 对象

      // const groupNode = new GroupNode();
      // groupNode.add(lineBottom);
      // groupNode.add(lineTop);
      // groupNode.add(segmentMesh);
      // console.log('groupNode', groupNode);

      const lineGroup = new Group();
      lineGroup.add(lineBottom);
      lineGroup.add(lineTop);
      lineGroup.add(segmentMesh);
      // lineGroup.add(groupNode);
      console.log('lineGroup', lineGroup);
      this.line = lineGroup; // 赋值给 this.line
      this._lineGeometry = null; // 不再需要单一的几何体
      this.lineMaterial = null; // 不再需要单一的材质

      // // 合并模型
      // const geometryArray = [
      //   this.lineGeometryBottom,
      //   this.lineGeometryTop,
      //   segmentMesh.geometry
      //   // arrowGeometry // 使用箭头的 BufferGeometry
      // ];

      // const materialArray = [
      //   this.lineMaterialBottom,
      //   this.lineMaterialTop,
      //   this.arrowMaterial
      //   // this.lineMaterialTop // 使用箭头的材质
      // ];

      // const mergedGeometries = BufferGeometryUtils.mergeBufferGeometries(geometryArray, true);
      // const singleMergeMesh = new Mesh(mergedGeometries, materialArray);

      // this.line = singleMergeMesh; // 赋值给 this.line
      // this._lineGeometry = this.line.geometry;
      // this.lineMaterial = this.lineMaterialTop;

      this.line.clock = new Clock();
    }
  }
}
