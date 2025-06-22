/* eslint-disable no-param-reassign */
// CSM.js
import {
  WebGLRenderTarget,
  Matrix4,
  MeshDepthMaterial,
  Vector2,
  Vector3,
  RGBADepthPacking,
  MathUtils,
  Box3,
  NearestFilter,
  Color
} from 'three';
import { CSMFrustum } from './CSMFrustum';
import { Layers } from '../../enum/index';

const _lightOrientationMatrix = new Matrix4();
const _lightOrientationMatrixInverse = new Matrix4();
const _cameraToLightMatrix = new Matrix4();
const _lightSpaceFrustum = new CSMFrustum({ webGL: true });
const _bbox = new Box3();
const _center = new Vector3();
const _up = new Vector3(0, 1, 0);
const _depthMaterial = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
const _projScreenMatrix = /* @__PURE__ */ new Matrix4();
// todo needs update

export default class CSM {
  constructor({ camera, light }) {
    this.camera = camera;
    this.light = light;
    this._cascades = 4;
    // this.shadowMapSize = shadowMapSize;
    // this.shadowBias = shadowBias;
    this.shadowMapSize = 4096;
    this._mapSize = new Vector2(this.shadowMapSize, this.shadowMapSize);
    this._lightMargin = 100;
    this._shadowFar = 1000;
    this._lambda = 0;

    // 记录都当当前的dir
    this.lightDir = new Vector3()
      .subVectors(
        light.target.getWorldPosition(new Vector3()),
        light.getWorldPosition(new Vector3())
      )
      .normalize();

    this.frustums = [];
    this.breaks = [];
    this.shadowCameras = [];
    this.renderTargets = [];

    this.shadowMatrices = [];
    this._clearColor = new Color();
    this._init();
    this.lightNear = 1;
    this._fade = true;
    this.lightFar = 10000;
  }

  set cascades(value) {
    if (this._cascades === value) return;
    this._cascades = value;
  }

  get cascades() {
    return this._cascades;
  }

  set fade(value) {
    if (this._fade === value) return;
    this._fade = value;
    this.updateFrustums();
    // 强制更新material
    if (this.manager) this.manager.updateDefines();
  }

  get fade() {
    return this._fade;
  }

  set shadowFar(value) {
    if (this._shadowFar === value) return;
    this._shadowFar = value;
    this.updateFrustums();
  }

  get shadowFar() {
    return this._shadowFar;
  }

  set mapSize(value) {
    if (this._mapSize.x === value[0] && this._mapSize.y === value[1]) return;

    // eslint-disable-next-line no-restricted-syntax
    for (const renderTarget of this.renderTargets) {
      renderTarget.setSize(value[0], value[1]);
    }
    this._mapSize.set(value[0], value[1]);
    // eslint-disable-next-line prefer-destructuring
    this.shadowMapSize = value[0];
  }

  get mapSize() {
    return this._mapSize;
  }

  set lightNear(value) {
    if (this._lightNear === value) return;
    this._lightNear = value;
    for (let i = 0; i < this.cascades; i++) {
      this.shadowCameras[i].near = value;
      this.shadowCameras[i].updateProjectionMatrix();
    }
  }

  get lightNear() {
    return this._lightNear;
  }

  set lightFar(value) {
    if (this._lightFar === value) return;
    this._lightFar = value;
    for (let i = 0; i < this.cascades; i++) {
      this.shadowCameras[i].far = value * 1.5;
      this.shadowCameras[i].updateProjectionMatrix();
    }
  }

  get lightFar() {
    return this._lightFar;
  }

  set lambda(value) {
    if (this._lambda === value) return;
    this._lambda = value;
    this.updateFrustums();
  }

  get lambda() {
    return this._lambda;
  }

  set lightMargin(value) {
    if (this._lightMargin === value) return;
    this._lightMargin = value;
  }

  get lightMargin() {
    return this._lightMargin;
  }

  getExtendedBreaks(target) {
    while (target.length < this.breaks.length) {
      target.push(new Vector2());
    }

    target.length = this.breaks.length;

    for (let i = 0; i < this.cascades; i++) {
      const amount = this.breaks[i];
      const prev = this.breaks[i - 1] || 0;
      target[i].x = prev;
      target[i].y = amount;
    }
  }

  _init() {
    this._computeBreaks();
    this._initFrustums();
    this._initResources();
  }

  _computeBreaks() {
    // const { near, far } = this.camera;
    const { camera } = this;
    const range = Math.min(camera.far, this.shadowFar);
    this.breaks.length = 0;

    function uniformSplit(amount, near, far, target) {
      for (let i = 1; i < amount; i++) {
        target.push((near + ((far - near) * i) / amount) / far);
      }

      target.push(1);
    }

    function logarithmicSplit(amount, near, far, target) {
      for (let i = 1; i < amount; i++) {
        target.push((near * (far / near) ** (i / amount)) / far);
      }

      target.push(1);
    }

    const _uniformArray = [];
    const _logArray = [];
    function practicalSplit(amount, near, far, lambda, target) {
      _uniformArray.length = 0;
      _logArray.length = 0;
      logarithmicSplit(amount, near, far, _logArray);
      uniformSplit(amount, near, far, _uniformArray);

      for (let i = 1; i < amount; i++) {
        target.push(MathUtils.lerp(_uniformArray[i - 1], _logArray[i - 1], lambda));
      }

      target.push(1);
    }

    const { lambda } = this;
    if (lambda === 0) {
      uniformSplit(this.cascades, camera.near, range, this.breaks);
    } else if (lambda === 1) {
      logarithmicSplit(this.cascades, camera.near, range, this.breaks);
    } else {
      practicalSplit(this.cascades, camera.near, range, lambda, this.breaks);
    }
  }

  _initFrustums() {
    this.mainFrustum = new CSMFrustum({ webGL: true });
    this.mainFrustum.setFromProjectionMatrix(this.camera.projectionMatrix, this.shadowFar);
    this.mainFrustum.split(this.breaks, this.frustums);
  }

  _initResources() {
    for (let i = 0; i < this.cascades; i++) {
      const renderTarget = new WebGLRenderTarget(this.mapSize.x, this.mapSize.y, {
        minFilter: NearestFilter,
        maxFilter: NearestFilter
      });
      renderTarget.texture.name = `CSM.ShadowMap${i}`;
      this.renderTargets.push(renderTarget);

      const cam = this.light.shadow.camera.clone();
      cam.layers.set(0);
      cam.layers.set(Layers.csm);
      cam.near = 1;
      cam.far = this.shadowFar * 1.5;
      cam.updateProjectionMatrix();
      // 设置对应shadowmap layers
      // cam.layers.enable(SHADOW_LAYER);
      this.shadowCameras.push(cam);

      this.shadowMatrices.push(new Matrix4());
    }
  }

  update() {
    const {
      cascades,
      camera,
      frustums,
      shadowCameras,
      shadowMatrices,
      lightMargin,
      shadowMapSize
    } = this;

    // this.lightDir.applyAxisAngle(new Vector3(0, 1, 0), 0.01);
    _lightOrientationMatrix.lookAt(new Vector3(), this.lightDir.clone().normalize(), _up);
    _lightOrientationMatrixInverse.copy(_lightOrientationMatrix).invert();
    _cameraToLightMatrix.multiplyMatrices(_lightOrientationMatrixInverse, camera.matrixWorld);

    for (let i = 0; i < cascades; i++) {
      frustums[i].toSpace(_cameraToLightMatrix, _lightSpaceFrustum);

      const nearVerts = _lightSpaceFrustum.vertices.near;
      const farVerts = _lightSpaceFrustum.vertices.far;

      _bbox.makeEmpty();
      for (let j = 0; j < 4; j++) {
        _bbox.expandByPoint(nearVerts[j]);
        _bbox.expandByPoint(farVerts[j]);
      }

      const center = _bbox.getCenter(_center);
      center.z = _bbox.max.z + lightMargin;

      // to fix: 缓存计算结果
      const texelSize = (shadowCameras[i].right - shadowCameras[i].left) / shadowMapSize;
      const texelHeight = (shadowCameras[i].top - shadowCameras[i].bottom) / shadowMapSize;
      center.x = Math.floor(center.x / texelSize) * texelSize;
      center.y = Math.floor(center.y / texelHeight) * texelHeight;

      center.applyMatrix4(_lightOrientationMatrix);

      const cam = shadowCameras[i];
      cam.position.copy(center);
      cam.lookAt(center.clone().add(this.lightDir)); // lightDir 是世界空间方向
      cam.updateMatrixWorld();

      // this.updateShadowBounds();
      shadowMatrices[i].set(
        0.5,
        0.0,
        0.0,
        0.5,
        0.0,
        0.5,
        0.0,
        0.5,
        0.0,
        0.0,
        0.5,
        0.5,
        0.0,
        0.0,
        0.0,
        1.0
      );

      _projScreenMatrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      shadowMatrices[i].multiply(_projScreenMatrix);
    }
  }

  render(renderer, scene, depthRenderer) {
    // scene.updateMatrixWorld();
    scene.overrideMaterial = _depthMaterial;
    renderer.getClearColor(this._clearColor);
    const oldAlpha = renderer.getClearAlpha();
    const oldBackground = scene.background;
    scene.background = null;
    // renderer.setClearColor(0xffffff, 1.0);
    for (let i = 0; i < this.cascades; i++) {
      const cam = this.shadowCameras[i];
      cam.updateProjectionMatrix();
      //   this._updateCascadeCamera(cam, light, i, uuid);
      this.shadowMatrices[i].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

      // renderer.setRenderTarget(this.renderTargets[i]);
      // renderer.clearDepth();
      // renderer.clear(true, true, true);
      // renderer.render(scene, cam);
      depthRenderer.render(cam, this.renderTargets[i], 0xffffff);
    }
    scene.overrideMaterial = null;
    scene.background = oldBackground;
    renderer.setClearColor(this._clearColor, oldAlpha);
    renderer.setRenderTarget(null);
  }

  updateShadowBounds() {
    const { frustums } = this;
    for (let i = 0; i < frustums.length; i++) {
      const shadowCam = this.shadowCameras[i];
      const frustum = this.frustums[i];

      // Get the two points that represent that furthest points on the frustum assuming
      // that's either the diagonal across the far plane or the diagonal across the whole
      // frustum itself.
      const nearVerts = frustum.vertices.near;
      const farVerts = frustum.vertices.far;
      const point1 = farVerts[0];
      let point2;
      if (point1.distanceTo(farVerts[2]) > point1.distanceTo(nearVerts[2])) {
        // eslint-disable-next-line prefer-destructuring
        point2 = farVerts[2];
      } else {
        // eslint-disable-next-line prefer-destructuring
        point2 = nearVerts[2];
      }

      let squaredBBWidth = point1.distanceTo(point2);
      if (this._fade) {
        // expand the shadow extents by the fade margin if fade is enabled.
        const { camera } = this;
        const far = Math.max(camera.far, this.shadowFar);
        const linearDepth = frustum.vertices.far[0].z / (far - camera.near);
        // eslint-disable-next-line no-restricted-properties
        const margin = 0.25 * Math.pow(linearDepth, 2.0) * (far - camera.near);

        squaredBBWidth += margin;
      }

      shadowCam.left = -squaredBBWidth / 2;
      shadowCam.right = squaredBBWidth / 2;
      shadowCam.top = squaredBBWidth / 2;
      shadowCam.bottom = -squaredBBWidth / 2;
      shadowCam.updateProjectionMatrix();
    }
  }

  updateFrustums() {
    this._computeBreaks();
    // update cascades
    this.camera.updateProjectionMatrix();
    this.mainFrustum.setFromProjectionMatrix(this.camera.projectionMatrix, this.shadowFar);
    this.mainFrustum.split(this.breaks, this.frustums);
    this.updateShadowBounds();
    // fofix:
    // this.updateUniforms;
  }

  getCamera(index) {
    return this.shadowCameras[index];
  }

  getMatrix() {
    return this.shadowMatrices;
  }
}
