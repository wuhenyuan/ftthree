import { MeshLine, MeshLineMaterial } from 'three.meshline';
import {
  Mesh,
  Vector2,
  Clock,
  DoubleSide,
  BufferGeometry,
  BufferAttribute,
  Vector3,
  Matrix4,
  TextureLoader
} from 'three';
import OverlayLineNode from '../OverlayLineNode';
// import * as BufferGeometryUtils from 'three/example/jsm/utils/BufferGeometryUtils.js';
// eslint-disable-next-line import/extensions
import * as BufferGeometryUtils from './BufferGeometryUtils.js';
import arrowMap from '../../../assets/texture/arrow05.jpg';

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
      opacity,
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

  //     meshLineBottom.setGeometry(geometry);
  //     meshLineTop.setGeometry(geometry);

  //     const lineBottom = new Mesh(meshLineBottom.geometry, this.lineMaterialBottom);
  //     const lineTop = new Mesh(meshLineTop.geometry, this.lineMaterialTop);

  //     this.lineGeometryBottom = lineBottom.geometry;
  //     this.lineGeometryTop = lineTop.geometry;

  //     this.lineMaterialTop.repeat.set(value.repeat, 1);

  //     // 获取线条的最后一个点和倒数第二个点
  //     const points = geometry.attributes.position.array;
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
  //     const length = value.width * 1.5; // 延伸线条的长度，稍长于线条宽度
  //     const { width } = value; // 延伸线条的宽度，和原线条宽度一致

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
  //     const segmentMesh = new Mesh(meshSegment.geometry, this.arrowMaterial);

  //     // 创建箭头几何体
  //     // const arrowGeometry = new BufferGeometry();

  //     // // 计算箭头的顶点坐标
  //     // const arrowTip = new Vector3().addVectors(
  //     //   lastPoint,
  //     //   direction.clone().multiplyScalar(length)
  //     // );
  //     // const side1 = new Vector3()
  //     //   .crossVectors(new Vector3(0, 1, 0), direction)
  //     //   .normalize()
  //     //   .multiplyScalar(width / 2);
  //     // const side2 = side1.clone().negate();

  //     // const arrowBase1 = new Vector3().addVectors(lastPoint, side1);
  //     // const arrowBase2 = new Vector3().addVectors(lastPoint, side2);

  //     // // 箭头顶点坐标数组
  //     // const arrowVertices = new Float32Array([
  //     //   arrowTip.x,
  //     //   arrowTip.y,
  //     //   arrowTip.z, // 箭头尖端
  //     //   arrowBase1.x,
  //     //   arrowBase1.y,
  //     //   arrowBase1.z, // 箭头底部右侧
  //     //   arrowBase2.x,
  //     //   arrowBase2.y,
  //     //   arrowBase2.z // 箭头底部左侧
  //     // ]);

  //     // arrowGeometry.setAttribute('position', new BufferAttribute(arrowVertices, 3));
  //     // arrowGeometry.setIndex([0, 1, 2]);
  //     // const meshArrow = new MeshLine();
  //     // meshArrow.setGeometry(arrowGeometry);
  //     // const arrowMesh = new Mesh(meshArrow.geometry, this.lineMaterialBottom);

  //     // 參考：https://blog.csdn.net/weixin_52125363/article/details/122454894
  //     // arrowColor.children[0].geometry.index = 1;

  //     // 确保所有几何体具有一致的index属性

  //     const geometryArray = [
  //       this.lineGeometryBottom,
  //       this.lineGeometryTop,
  //       segmentMesh.geometry
  //       // arrowMesh.geometry
  //     ]; // 将你的要合并的多个geometry放入到该数组

  //     const materialArray = [
  //       this.lineMaterialBottom,
  //       this.lineMaterialTop,
  //       this.lineGeometryBottom
  //       // this.lineGeometryBottom
  //     ]; // 将你的要赋值的多个material放入到该数组

  //     // 合并模型
  //     const mergedGeometries = BufferGeometryUtils.mergeBufferGeometries(geometryArray, true);
  //     const singleMergeMesh = new Mesh(mergedGeometries, materialArray);

  //     // 创建一个Object3D
  //     // const lineGroup = new Group();
  //     // lineGroup.add(lineBottom);
  //     // lineGroup.add(lineTop);
  //     // lineGroup.add(arrowHelper);

  //     this.line = singleMergeMesh; // 赋值给this.line
  //     this._lineGeometry = this.line.geometry;
  //     this.lineMaterial = this.lineMaterialTop;

  //     this.line.clock = new Clock();
  //   }
  // }
  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);

      const meshLineBottom = new MeshLine();
      const meshLineTop = new MeshLine();
      const geometry = this.getTemGeometry(value.path);

      meshLineBottom.setGeometry(super.getTemGeometry(value.path));
      meshLineTop.setGeometry(super.getTemGeometry(value.path));

      const lineBottom = new Mesh(meshLineBottom.geometry, this.lineMaterialBottom);
      const lineTop = new Mesh(meshLineTop.geometry, this.lineMaterialTop);

      this.lineGeometryBottom = lineBottom.geometry;
      this.lineGeometryTop = lineTop.geometry;

      this.lineMaterialTop.repeat.set(value.repeat, 1);

      // 获取线条的最后一个点和倒数第二个点
      const points = geometry.attributes.position.array;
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
      const { width } = value; // 延伸线条的宽度，和原线条宽度一致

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
      this.arrowGeometry = segmentGeometry;

      // 创建 MeshLine 对象
      const meshSegment = new MeshLine();
      meshSegment.setGeometry(segmentGeometry);
      const segmentMesh = new Mesh(meshSegment.geometry, this.arrowMaterial);

      // // 创建箭头几何体
      // const arrowGeometry = new BufferGeometry();

      // // 计算箭头的两个底边的点
      // const side = new Vector3()
      //   .crossVectors(new Vector3(0, 1, 0), direction)
      //   .normalize()
      //   .multiplyScalar(width / 2);

      // // 箭头尖端
      // const arrowTip = new Vector3().addVectors(
      //   lastPoint,
      //   direction.clone().multiplyScalar(length)
      // );

      // // 箭头底部两个点
      // const arrowBase1 = new Vector3().addVectors(
      //   arrowTip,
      //   side.clone().applyMatrix4(new Matrix4().makeRotationZ(Math.PI / 6)) // 向右旋转30度
      // );
      // const arrowBase2 = new Vector3().addVectors(
      //   arrowTip,
      //   side.clone().applyMatrix4(new Matrix4().makeRotationZ(-Math.PI / 6)) // 向左旋转30度
      // );

      // // 定义箭头的顶点和面
      // const arrowVertices = new Float32Array([
      //   arrowTip.x,
      //   arrowTip.y,
      //   arrowTip.z, // 箭头尖端
      //   arrowBase1.x,
      //   arrowBase1.y,
      //   arrowBase1.z, // 箭头底部右侧
      //   arrowBase2.x,
      //   arrowBase2.y,
      //   arrowBase2.z // 箭头底部左侧
      // ]);

      // arrowGeometry.setAttribute('position', new BufferAttribute(arrowVertices, 3));
      // arrowGeometry.setIndex([0, 1, 2]);

      // // 创建 Mesh 对象
      // const meshArrow = new Mesh(arrowGeometry, this.arrowMaterial);

      // 合并模型
      const geometryArray = [
        this.lineGeometryBottom,
        this.lineGeometryTop,
        segmentMesh.geometry
        // arrowGeometry // 使用箭头的 BufferGeometry
      ];
      console.log('arrowMap', arrowMap);

      const materialArray = [
        this.lineMaterialBottom,
        this.lineMaterialTop,
        this.arrowMaterial
        // this.lineMaterialTop // 使用箭头的材质
      ];

      const mergedGeometries = BufferGeometryUtils.mergeBufferGeometries(geometryArray, true);
      const singleMergeMesh = new Mesh(mergedGeometries, materialArray);

      this.line = singleMergeMesh; // 赋值给 this.line
      this._lineGeometry = this.line.geometry;
      this.lineMaterial = this.lineMaterialTop;

      this.line.clock = new Clock();
    }
  }
}
