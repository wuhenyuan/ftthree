import * as THREE from "three";

export default class Store {
  static curDraft = null; // 当前活动草图

  static drafts = [];

  static sidePoints = []; // 边线点

  static lastPoint = null;

  static step = 0;

  // eslint-disable-next-line camelcase
  static matrix_identity = new THREE.Matrix4();

  static EPS = 0.000001;

  static cornerTheta = 0.9848; // 墙线最小夹角(10度)

  static dimensionSizeObjects = {
    x: "length",
    y: "height",
    z: "width",
  };

  // 楼房信息
  static houseParameter = {
    thickness: 0.2,
    height: 2.0,
    wallColumn: {
      // 墙柱
      size: 0.5, // 方柱长宽
      radius: 0.3, // 圆柱半径
      height: 4.5,  //
    },
  };

  static objWallLines = {}; // 房间对应的墙线

  static floorTexture = null; // 地板默认贴图

  static floorMaterial = new THREE.MeshStandardMaterial({
    side: 2,
    name: "floor",
  });

  static wallMaterial = new THREE.MeshStandardMaterial({
    name: "wall",
  });

  static ceilMaterial = new THREE.MeshStandardMaterial({
    side: 2,
    name: "ceil",
  });

  static outerFrameMaterial = new THREE.MeshStandardMaterial({
    name: "outerFrame",
  });

  static wallColumnMaterial = new THREE.MeshStandardMaterial({
    side: 2,
    color: '#FAFAFA',
    emissive: '#898989',
    roughness: 0.15, 
    metalness: 0.25,
  });

  static fogColor = '#B3B3B3';

  static groundMaterial = new THREE.MeshStandardMaterial({
    side: 2,
    name: 'ground',
    color: this.fogColor,
    envMapIntensity: 0,
  });


  static raycast = new THREE.Raycaster();
}
