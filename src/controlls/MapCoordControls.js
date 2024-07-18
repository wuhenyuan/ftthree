import {
  OrthographicCamera,
  Vector2,
  Vector3,
  TorusGeometry,
  Color,
  CylinderGeometry
} from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils';
import BaseController from './BaseController';
import { MathTool, ObjectUtils } from '../utils';

const EquatorialPerimeterHalf = 20037508.3427892; // 赤道一半周长

const EquatorialRadius = 6378137.0; // 赤道半径

const _v2 = new Vector2();
const _v3 = new Vector3();

const _toDeg = 180 / Math.PI;
const _toRad = Math.PI / 180;

// 坐标系统控制器
export default class MapCoordControls extends BaseController {
  constructor(app) {
    super(app);
    this.createCamera();
    this.createRotateGeometry();
    this.domElement = this.app.renderer.domElement;
    this._enabled = false;
    this.MapCoordState = {
      mode: 0, // 0: 同步操作 1：模型操作 2：地图操作 -1不做任何处理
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

    this.updateMapCoordinateHandler = this.updateMapCoordinate.bind(this);
    this.updateModelLayerHandler = this.updateModelLayer.bind(this);
    this.asyncSceneByMapHandler = this.asyncSceneByMap.bind(this);
    this.panToHandler = this.panTo.bind(this);
  }

  get enabled() {
    this.setMap();
    return this._enabled;
  }

  set enabled(value) {
    this._enabled = !!value;
    // 需要threeMgr viewer设置enabled限制操作
    this.setEnabled();
  }

  get lesserControls() {
    return this.app.transform.lesserControls;
  }

  get modelGroup() {
    return this.app.objectManger.modelLayer;
  }

  get mercator() {
    return this.MapCoordState.mercator;
  }

  on() {
    this.lesserControls.addEventListener('change', this.updateMapCoordinateHandler);
    this.lesserControls.addEventListener('objectChange', this.updateMapCoordinateHandler);
  }

  setEnabled() {
    if (this.enabled) {
      // 缓存相机及场景内容
      if (!this.oldCamera) this.oldCamera = this.app.camera;
      if (!this.oldEffectEnabled) this.oldEffectEnabled = this.app.EffectManager.enable;
      if (!this.oldSceneEnvironment) this.oldSceneEnvironment = this.app.scene.environment;
      if (!this.oldSceneBackGround) this.oldSceneBackGround = this.app.scene.background;
      // 失焦场景
      this.app.activeCamera = this.camera;
      this.app.camera.object = this.camera;
      this.app.transform.mainControls.camera = this.camera;
      this.setTransformControls();
      this.switchCameraView(1);
      this.app.EffectManager.enable = false;
      this.app.objectManger.spaceEffectLayer.visible = false;
      this.app.scene.environment = null;
      this.app.scene.background = null;
      this.modelGroup.rotateY(MathTool.angleToRadian(this.mercator.rotationY));
      this.lesserControl.attach(this.modelGroup);
      if (this.camera.near !== this.oldCamera.near || this.camera.far !== this.oldCamera.far) {
        this.camera.near = this.oldCamera.near;
        this.camera.far = this.oldCamera.far;
        this.camera.updateProjectionMatrix();
      }
      this.camera.layers.mask = this.oldCamera.layers.mask;
    } else {
      if (!this.oldCamera) return;
      this.app.activeCamera = this.oldCamera;
      this.app.camera.object = this.oldCamera;
      this.app.transform.mainControls.camera = this.oldCamera;
      this.app.transform.setMode('translate');
      this.app.transform.setLesserControlsChildVisibility({
        mode: 'rotate',
        state: {
          X: 1,
          Z: 1,
          E: 1,
          XYZE: 1
        }
      });
      this.lesserControls._gizmo.picker.rotate.children[2].geometry =
        this.lesserControls._gizmo.picker.rotate.children[2]._geometry;
      delete this.lesserControls._gizmo.picker.rotate.children[2]._geometry;
      this.lesserControls._gizmo.gizmo.rotate.children[2].geometry =
        this.lesserControls._gizmo.gizmo.rotate.children[2]._geometry;
      delete this.lesserControls._gizmo.gizmo.rotate.children[2]._geometry;
      this.lesserControls._gizmo.gizmo.rotate.children[2].material._color = new Color('#00ff00');
      this.oldCamera = null;
      this.switchCameraView(0);
      this.app.EffectManager.enable = this.oldComposerEnabled;
      this.editor.spaceEffectGroup.visible = true;
      this.scene.background = this.oldSceneBackGround;

      this.resetRotate();

      this.domElement.style.opacity = 1.0;

      this.domElement.style.pointerEvents = 'auto';

      this.lesserControls.detach();

      delete this.oldCamera;
      delete this.oldEffectEnabled;
      delete this.oldSceneBackGround;
    }
  }

  setTransformControls() {
    this.app.transform.setMode('rotate');
    this.app.transform.setLesserControlsChildVisibility({
      mode: 'rotate',
      state: {
        X: 0,
        Z: 0,
        E: 0,
        XYZE: 0
      }
    });
    this.lesserControls._gizmo.picker.rotate.children[2]._geometry =
      this.lesserControls._gizmo.picker.rotate.children[2].geometry;
    this.lesserControls._gizmo.picker.rotate.children[2].geometry = this.rotatePickerGeometry;
    this.lesserControls._gizmo.gizmo.rotate.children[2]._geometry =
      this.lesserControls._gizmo.gizmo.rotate.children[2].geometry;
    this.lesserControls._gizmo.gizmo.rotate.children[2].geometry = this.rotateGizmoGeometry;
    this.lesserControls._gizmo.gizmo.rotate.children[2].material._color = new Color('#FF7000');
  }

  // 切换相机视图
  switchCameraView(mode = 0) {
    switch (mode) {
      case 0:
        this.app.camera.controls.enableRotate = !mode;
        break;
      case 1: // 顶视图
        this.app.camera.controls.enableRotate = !mode;
        // 聚焦整个场景
        this.objectInFocus(this.modelGroup, 0, new Vector3(0, 1, 0), 0.2);
        break;
      default:
        break;
    }
  }

  resetRotate() {
    this.modelGroup.rotation.set(0, 0, 0);
    this.modelGroup.updateMatrixWorld(true);
  }

  createCamera() {
    this.app.renderer.getSize(_v2);
    const halfW = _v2.x / 2;
    const halfH = _v2.y / 2;
    const { near, far } = this.app.camera;
    this.camera = new OrthographicCamera(-halfW, halfW, halfH, -halfH, near, far);
  }

  createRotateGeometry() {
    const torusGeometry = new TorusGeometry(0.5, 0.0075, 3, 64, Math.PI);
    torusGeometry.rotateX(Math.PI / 2);
    const arrowGeometryLeft = new CylinderGeometry(0, 0.02, 0.07, 12);
    arrowGeometryLeft.rotateX(-Math.PI / 2);
    const arrowGeometryRight = arrowGeometryLeft.clone();
    arrowGeometryLeft.translate(-0.5, 0, 0);
    arrowGeometryRight.translate(0.5, 0, 0);
    this.rotateGizmoGeometry = BufferGeometryUtils.mergeBufferGeometries([
      torusGeometry,
      arrowGeometryLeft,
      arrowGeometryRight
    ]);
    this.rotateGizmoGeometry.computeBoundingSphere();

    this.rotatePickerGeometry = new TorusGeometry(0.5, 0.0075 * 5, 4, 24);
    this.rotatePickerGeometry.rotateX(Math.PI / 2);
  }

  // 设置地图操作模式
  setMode(mode) {
    this.setMap();
    this.mode = mode;

    // 重新绑定移动事件
    this.domElement.style.pointerEvents = 'none';
    this.map.removeEventListener('move', this.updateMapCoordinateHandler);
    this.map.removeEventListener('move', this.asyncSceneByMapHandler);

    switch (this.state.mode) {
      case 0: // 同步操作
        this.map.addEventListener('move', this.asyncSceneByMapHandler);
        break;
      case 1: // 模型操作
        this.domElement.style.pointerEvents = 'auto';
        break;
      case 2: // 地图操作
        this.map.addEventListener('move', this.updateMapCoordinateHandler);
        break;
      default:
        break;
    }
  }

  setMap() {
    // 强制获取地图对象
    // if (this.map) return;  // 地图切换过程中不断销毁重建map 这边也需同步绑定
    if (!window.map || !window.map.getMapType) {
      // console.warn('更新失败，无地图实例!');
      return;
    }
    if (this.map !== window.map) {
      this.map = window.map;
      this.T = window.T;
    }
  }

  // 同步场景变化
  asyncSceneByMap() {
    if (!this.enabled || !this.map) return;
    const mapCenter = this.map.getCenter();
    const bounds = this.map.getBounds();
    const cMercator = this.lngLatToXY(mapCenter.lng, mapCenter.lat);
    const swMercator = this.lngLatToXY(bounds.kq.lng, bounds.kq.lat);
    const originalScale = this.mercator.scale[2];

    const h = 2 * (cMercator.y - swMercator.y) * originalScale;
    const w = (h * this.domElement.clientWidth) / this.domElement.clientHeight;

    this.camera.left = w / -2;
    this.camera.right = w / 2;
    this.camera.top = h / 2;
    this.camera.bottom = h / -2;
    this.camera.zoom = 1.0;
    this.camera.updateProjectionMatrix();

    const cWorld = this.lonlatToMercator(mapCenter.lng, mapCenter.lat);

    const box = ObjectUtils.utilsGetBox(this.modelGroup, undefined, undefined, true);

    this.setCameraTransfrom(
      [cWorld[0], cWorld[1] + box.max.y + 100, cWorld[2]],
      [cWorld[0], cWorld[1], cWorld[2]]
    );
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

    return [lon, lat, alt];
  }

  setCameraTransfrom(position, target) {
    this.camera.position.set(...position);
    this.app.camera.target = [...target];
  }

  setMapCoordinate(data) {
    if (!this.enabled || !this.map) return;
    if (data.lon === undefined || data.lat === undefined) return;
    if (
      ObjectUtils.utilsFloatEqual(data.lon, this.mercator.center.lon) &&
      ObjectUtils.utilsFloatEqual(data.lat, this.mercator.center.lat) &&
      ObjectUtils.utilsFloatEqual(data.opacity, this.mercator.opacity) &&
      ObjectUtils.utilsFloatEqual(data.rotation, this.mercator.rotationY) &&
      ObjectUtils.utilsFloatEqual(data.scale, 1 / this.mercator.scale[2])
    ) {
      this.domElement.style.opacity = data.opacity || this.mercator.opacity;
      this.map.panTo(new this.T.LngLat(data.lon, data.lat));
      return;
    }
    const bounds = this.map.getBounds();
    const slat = bounds.kq.lat; // 左下角 纬度
    const slng = bounds.kq.lng; // 左下角 经度
    const nlat = bounds.Lq.lat; //  右上角 纬度
    const nlng = bounds.Lq.lng; // 右上角 经度

    data.scale = data.scale || 50;

    const mapstate = {
      center: {
        z: data.alt || 0,
        lon: data.lon,
        lat: data.lat
      },
      scale: [1 / data.scale, (1 / data.scale) * this.mercator.YScale, 1 / data.scale],
      rotationY: Number(data.rotation),
      opacity: data.opacity || this.mercator.opacity
    };

    this.domElement.style.opacity = mapstate.opacity;

    this.resetRotate();
    this.modelGroup.rotateY(MathTool.angleToRadian(mapstate.rotationY));

    const cMercator = this.lngLatToXY(data.lon, data.lat);
    mapstate.center.x = cMercator.x;
    mapstate.center.y = cMercator.y;
    this.saveMapState(mapstate);

    // 范围外直接跳转
    if (data.lat > nlat || data.lon > nlng || data.lat < slat || data.lon < slng) {
      this.map.removeEventListener('moveend', this.panToHandler);
      this.map.addEventListener('moveend', this.panToHandler);
      this._enabled = false;
      // this.map.panTo([data.lat, data.lon]);
      this.map.panTo(new this.T.LngLat(data.lon, data.lat));
    } else {
      // 范围内只做模型的变换
      this.asyncSceneByMap();
    }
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

  panTo() {
    setTimeout(() => {
      this._enabled = true;
      const center = this.map.getCenter(); // 地图中心经纬度
      console.log(center);
      this.asyncSceneByMap();
      this.map.removeEventListener('moveend', this.panToHandler);
    });
  }

  updateModelLayer() {
    if (!this.enabled) return;

    const { mercator } = this;
    mercator.rotationY = this.getRotationY();
    const data = {
      lat: mercator.center.lat,
      lon: mercator.center.lon,
      rotation: mercator.rotationY,
      opacity: mercator.opacity,
      scale: 1 / mercator.scale[1]
    };
    this.app.events.emitMapCoordinateEvent(data); // 深监听
  }

  // 更新地图信息
  updateMapCoordinate() {
    if (!this.enabled || !this.map) return;

    const center = this.map.getCenter(); // 地图中心经纬度
    const bounds = this.map.getBounds();

    const slat = bounds.kq.lat; // 左下角 纬度
    const slng = bounds.kq.lng; // 左下角 经度
    const nlat = bounds.Lq.lat; //  右上角 纬度
    const nlng = bounds.Lq.lng; // 右上角 经度

    const mapData = {
      center: {
        lat: center.lat,
        lon: center.lng,
        alt: 0 // 模型高度
      },
      bounds: {
        sw: {
          // 左下
          lat: slat,
          lon: slng
        },
        ne: {
          // 右上
          lat: nlat,
          lon: nlng
        }
      },
      YScale: 1.0, // 高度系数
      rotationY: this.getRotationY(),
      mapZoom: this.map ? this.map.getZoom() : '' // 地图缩放等级
    };

    this.calibrateCoordinateByMap(mapData);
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
    const cWorld = this.NDCToWorld(0, 0); // 原点
    const swWorld = this.NDCToWorld(-1, -1); // 左下角
    const neWorld = this.NDCToWorld(1, 1); // 右上角

    cWorld.divideScalar(this.scene.scale.x);
    swWorld.divideScalar(this.scene.scale.x);
    neWorld.divideScalar(this.scene.scale.x);

    cWorld.lon = mapData.center.lon;
    cWorld.lat = mapData.center.lat;
    cWorld.alt = mapData.center.alt || 0;

    swWorld.lon = mapData.bounds.sw.lon;
    swWorld.lat = mapData.bounds.sw.lat;

    const cMercator = this.lngLatToXY(cWorld.lon, cWorld.lat);
    const swMercator = this.lngLatToXY(swWorld.lon, swWorld.lat);

    const scale = (2 * (cMercator.y - swMercator.y)) / (swWorld.z - neWorld.z);

    // -offset  y=-z
    const center = {
      x: cMercator.x - scale * cWorld.x,
      y: cMercator.y + scale * cWorld.z
    };

    // center.y += 0.75 * scale;

    const centerLngLat = this.xyToLngLat(center.x, center.y);

    this.saveMapState({
      center: {
        x: center.x,
        y: center.y,
        z: cWorld.alt,
        lon: centerLngLat.lng,
        lat: centerLngLat.lat
      },
      scale: [1 / scale, (1 / scale) * mapData.YScale, 1 / scale],
      rotationY: mapData.rotationY
    });

    // console.log(scale);
    // 触发事件
    this.app.events.emitMapCoordinateEvent({
      lat: centerLngLat.lat,
      lon: centerLngLat.lng,
      rotation: mapData.rotationY,
      opacity: this.mercator.opacity,
      scale
    });
  }

  getRotationY() {
    _v3.set(0, 0, 1).applyQuaternion(this.modelGroup.quaternion);
    return ((MathTool.radianToAngle(Math.atan2(-_v3.x, -_v3.z)) + 360) % 360) - 180;
  }

  // 更新墨卡托数据
  saveMapState(data) {
    this.state.mercator = {
      ...this.state.mercator,
      ...data
    };
  }

  NDCToWorld(x, y) {
    _v3.set(x, y, 0.5).unproject(this.camera);
    return _v3.clone();
  }

  // 聚焦整体场景
  objectInFocus(time = 1.5, direction = [1, 1, 1], expand = 1) {
    if (!this.modelGroup) return;
    const data = ObjectUtils.utilsGetFocusDataByObject(
      this.modelGroup,
      this.app.activeCamera,
      direction,
      expand
    );

    this.app.camera.flyTo({
      position: data.position.toArray(),
      target: data.center.toArray(),
      time
    });
  }
}
