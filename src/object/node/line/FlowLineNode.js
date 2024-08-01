import { MeshLine, MeshLineMaterial } from 'three.meshline';
import {
  Mesh,
  Vector2,
  Clock,
  DoubleSide,
  BufferGeometry,
  BufferAttribute,
  Vector3,
  Group,
  // PlaneGeometry,
  ArrowHelper
  // MeshBasicMaterial
} from 'three';
import OverlayLineNode from '../OverlayLineNode';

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

    this.soildColor = soildColor;
    // const arrowTexture = new TextureLoader().load(arrowMap);
    this.lineMaterialBottom = new MeshLineMaterial({
      useMap: false,
      color: soildColor,
      opacity,
      dashArray: 0,
      dashOffset: 0,
      dashRatio: 0.5,
      lineWidth: width,
      depthWrite: false,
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
      color: soildColor,
      opacity,
      useMap: true,
      lineWidth: width,
      dashRatio: 0.5,
      transparent: true,
      sizeAttenuation: 1,
      depthTest: true,
      resolution: this.resolution,
      side: DoubleSide
      // polygonOffset: polygonOffset || 0,
      // polygonOffsetUnits: polygonOffsetUnits || 0,
      // polygonOffsetFactor: polygonOffsetFactor || 0
    });
    // this.arrowMaterial.uniforms.offset.value.x = 0.2;
    // this.arrowMaterial.repeat.set(1, 1);

    // this.planeMaterial = new MeshBasicMaterial({
    //   map: arrowMap,
    //   // color: soildColor,
    //   transparent: true,
    //   opacity,
    //   side: DoubleSide
    // });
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

  set style(value) {
    this._style = value;

    if (!this.line) {
      this.initMaterial(value);

      const meshLineBottom = new MeshLine();
      const meshLineTop = new MeshLine();

      meshLineBottom.setGeometry(super.getTemGeometry(value.path));
      meshLineTop.setGeometry(super.getTemGeometry(value.path));

      const lineBottom = new Mesh(meshLineBottom.geometry, this.lineMaterialBottom);
      const lineTop = new Mesh(meshLineTop.geometry, this.lineMaterialTop);
      lineBottom.name = 'lineBottomMesh';
      lineTop.name = 'lineTopMesh';

      this.lineGeometryBottom = lineBottom.geometry;
      this.lineGeometryTop = lineTop.geometry;

      this.lineMaterialTop.repeat.set(value.repeat, 1);

      // 获取线条的最后一个点和倒数第二个点
      // const points = this.lineGeometryBottom.geometry.attributes.position.array;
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

      const direction = new Vector3().subVectors(lastPoint, secondLastPoint).normalize();
      const length = value.width * 3;

      const segmentGeometry = new BufferGeometry();
      const segmentVertices = new Float32Array([
        lastPoint.x,
        lastPoint.y,
        lastPoint.z, // 延伸线条起点
        lastPoint.x + direction.x * length,
        lastPoint.y + direction.y * length,
        lastPoint.z + direction.z * length // 延伸线条的终点
      ]);
      segmentGeometry.setAttribute('position', new BufferAttribute(segmentVertices, 3));
      segmentGeometry.setIndex([0, 1]);

      // 创建 MeshLine 对象
      const meshSegment = new MeshLine();
      meshSegment.setGeometry(segmentGeometry);
      const segmentMesh = new Mesh(meshSegment, this.arrowMaterial);
      segmentMesh.name = 'arrowMesh';
      this.arrowGeometry = meshSegment.geometry;
      console.log('this.arrowMaterial', this.arrowMaterial);

      this.arrowHelper = new ArrowHelper(
        direction,
        lastPoint,
        length,
        this.soildColor,
        length,
        length
      );
      console.log('lastPoint', lastPoint);
      const lineGroup = new Group();
      lineGroup.add(lineBottom);
      lineGroup.add(lineTop);
      // lineGroup.add(segmentMesh);
      lineGroup.add(this.arrowHelper);

      this.line = lineGroup; // 赋值给 this.line
      this._lineGeometry = null; // 不再需要单一的几何体
      this.lineMaterial = null; // 不再需要单一的材质

      this.line.clock = new Clock();
    }
  }
}
