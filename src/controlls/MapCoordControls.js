import { Vector3, TorusGeometry, Color, CylinderGeometry } from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils';
import BaseController from './BaseController';
import { MathTool } from '../utils';

const EquatorialPerimeterHalf = 20037508.3427892; // 赤道一半周长
const EquatorialRadius = 6378137.0; // 赤道半径

// const _v2 = new Vector2();
const _v3 = new Vector3();

const _toDeg = 180 / Math.PI;
const _toRad = Math.PI / 180;

// 坐标系统控制器
export default class MapCoordControls extends BaseController {
  constructor(app) {
    super(app);
    // this.createCamera();
    this.createRotateGeometry();

    this.state = {
      mercator: {
        center: {
          // 场景原点处经纬度和墨卡托信息
          lon: 116.40969,
          lat: 39.89945,
          alt: 0,
          x: 12958667.41420283,
          y: 4851341.367759771,
          z: 0
        },
        scale: [1, 1, 1],
        YScale: 1.0, // 高度系数
        rotationY: 0, // 旋转
        opacity: 0.6
      }
    };
  }

  get mercator() {
    return this.state.mercator;
  }

  get lesserControls() {
    return this.app.transform.lesserControls;
  }

  setTransformController(state) {
    if (state) {
      this.lesserControls._gizmo.picker.rotate.children[2]._geometry =
        this.lesserControls._gizmo.picker.rotate.children[2].geometry;
      // this.lesserControls._gizmo.picker.rotate.children[2].geometry = this.rotatePickerGeometry;
      this.lesserControls._gizmo.gizmo.rotate.children[2]._geometry =
        this.lesserControls._gizmo.gizmo.rotate.children[2].geometry;
      // this.lesserControls._gizmo.gizmo.rotate.children[2].geometry = this.rotatePickerGeometry;
      this.lesserControls._gizmo.gizmo.rotate.children[2].material._color = new Color('#FF7000');
    } else {
      // 还原辅助轴几何体
      this.lesserControls._gizmo.picker.rotate.children[2].geometry =
        this.lesserControls._gizmo.picker.rotate.children[2]._geometry;
      delete this.lesserControls._gizmo.picker.rotate.children[2]._geometry;
      this.lesserControls._gizmo.gizmo.rotate.children[2].geometry =
        this.lesserControls._gizmo.gizmo.rotate.children[2]._geometry;
      delete this.lesserControls._gizmo.gizmo.rotate.children[2]._geometry;
      this.lesserControls._gizmo.gizmo.rotate.children[2].material._color = new Color('#00ff00');
    }
  }

  createRotateGeometry() {
    const torusGeometry = new TorusGeometry(0.5, 0.0075, 3, 64, Math.PI);
    torusGeometry.rotateX(Math.PI / 2);
    const arrowGeometryLeft = new CylinderGeometry(0, 0.02, 0.07, 12);
    arrowGeometryLeft.rotateX(-Math.PI / 2);
    const arrowGeometryRight = arrowGeometryLeft.clone();
    arrowGeometryLeft.translate(-0.5, 0, 0);
    arrowGeometryRight.translate(0.5, 0, 0);
    this.rotateGizmoGeometry = BufferGeometryUtils.mergeGeometries([
      torusGeometry,
      arrowGeometryLeft,
      arrowGeometryRight
    ]);
    this.rotateGizmoGeometry.computeBoundingSphere();

    this.rotatePickerGeometry = new TorusGeometry(0.5, 0.0075 * 5, 4, 24);
    this.rotatePickerGeometry.rotateX(Math.PI / 2);
  }

  // 经纬度转墨卡托
  lonlatToMercator(lon, lat, alt = 0) {
    let x = (lon * EquatorialPerimeterHalf) / 180;
    let y = Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) / (Math.PI / 180);
    y = (y * EquatorialPerimeterHalf) / 180;

    const { center, scale } = this.mercator;
    let z = alt;
    // 通过减去墨卡托投影的中心点 (center.x, center.y, center.z) 并按比例尺 (scale 数组的各个元素) 缩放坐标 (x, y, z)
    x -= center.x;
    y -= center.y;
    z -= center.z;

    x *= scale[0];
    y *= scale[1];
    z *= scale[2];

    // 包含墨卡托投影的坐标 [x, z, -y]。注意 -y 的变换，这可能是由于应用程序的3D空间中坐标系统的不同约定或方向
    return [x, z, -y];
  }

  // 墨卡托转经纬度
  mercatorTolonlat(xValue, yVlaue, zVlaue) {
    let x = xValue;
    let y = yVlaue;
    let z = zVlaue;
    if (x.isVector3) {
      const _x = x;
      x = _x.x;
      y = _x.y;
      z = _x.z;
    }
    z *= -1;
    const { scale, center } = this.mercator;
    x /= scale[0];
    y /= scale[2];
    z /= scale[1];

    let lon = x + center.x;
    let lat = z + center.y;
    const alt = y + center.z;

    lon = (lon / EquatorialPerimeterHalf) * 180;
    lat = (lat / EquatorialPerimeterHalf) * 180;
    lat = (180 / Math.PI) * (2 * Math.atan(Math.exp((lat * Math.PI) / 180)) - Math.PI / 2);

    return { lon, lat, alt };
  }

  // 经纬度转化为平面坐标
  // 避免极点处投影异常问题
  lngLatToXY(lng, lat) {
    let _lng = this.demarcationLng(lng); // 经度
    let _lat = this.demarcationLat(lat); // 纬度

    _lng *= _toRad;
    _lat *= _toRad;

    const x = _lng * EquatorialRadius;
    const y = EquatorialRadius * Math.log(Math.tan(Math.PI / 4 + 0.5 * _lat));

    return { x, y };
  }

  // 限制经度
  demarcationLng(lng) {
    return Math.abs(lng) <= 180 ? lng : lng - (lng < 0 ? -1 : 1) * 360;
  }

  // 限制维度
  demarcationLat(lat) {
    let _lat = lat;
    if (lat > 89.999999) {
      _lat = 89.999999;
    } else if (lat < -89.999999) {
      _lat = -89.999999;
    }
    return _lat;
  }

  // 墨卡托xy坐标转经纬度
  xyToLngLat(x, y) {
    let lng = this.demarcationLng(x / EquatorialRadius);
    let lat = Math.PI / 2 - 2 * Math.atan(Math.exp(-y / EquatorialRadius));

    lng *= _toDeg;
    lat *= _toDeg;

    return { lng, lat };
  }

  // 坐标校准处理
  calibrateCoordinateByMap(mapData) {
    const centeWorld = this.NDCToWorld(0, 0); // 原点
    const southwestWorld = this.NDCToWorld(-1, -1); // 左下角
    const northeastWorld = this.NDCToWorld(1, 1); // 右上角

    centeWorld.divideScalar(this.app.scene.scale.x);
    southwestWorld.divideScalar(this.app.scene.scale.x);
    northeastWorld.divideScalar(this.app.scene.scale.x);

    centeWorld.lon = mapData.center.lon;
    centeWorld.lat = mapData.center.lat;
    centeWorld.alt = mapData.center.alt || 0;

    southwestWorld.lon = mapData.bounds.sw.lon;
    southwestWorld.lat = mapData.bounds.sw.lat;

    const cMercator = this.lngLatToXY(centeWorld.lon, centeWorld.lat);
    const swMercator = this.lngLatToXY(southwestWorld.lon, southwestWorld.lat);

    const scale = (2 * (cMercator.y - swMercator.y)) / (southwestWorld.z - northeastWorld.z);

    // -offset  y=-z
    const center = {
      x: cMercator.x - scale * centeWorld.x,
      y: cMercator.y + scale * centeWorld.z
    };

    // center.y += 0.75 * scale;

    const centerLngLat = this.xyToLngLat(center.x, center.y);

    this.setMapState({
      center: {
        x: center.x,
        y: center.y,
        z: centeWorld.alt,
        lon: centerLngLat.lng,
        lat: centerLngLat.lat
      },
      scale: [1 / scale, (1 / scale) * mapData.YScale, 1 / scale],
      rotationY: mapData.rotationY
    });

    return {
      lat: centerLngLat.lat,
      lon: centerLngLat.lng,
      x: center.x,
      y: center.y,
      rotation: mapData.rotationY,
      opacity: this.mercator.opacity,
      scale
    };
  }

  getRotationY(node) {
    _v3.set(0, 0, 1).applyQuaternion(node.quaternion);
    return ((MathTool.radianToAngle(Math.atan2(-_v3.x, -_v3.z)) + 360) % 360) - 180;
  }

  // 更新墨卡托数据
  setMapState(data) {
    this.state.mercator = {
      ...this.state.mercator,
      ...data
    };
  }

  NDCToWorld(x, y) {
    _v3.set(x, y, 0.5).unproject(this.app.activeCamera);
    return _v3.clone();
  }
}
