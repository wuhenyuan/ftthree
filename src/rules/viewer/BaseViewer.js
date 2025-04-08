import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  AxesHelper,
  Mesh,
  BoxGeometry,
  MeshPhysicalMaterial,
  Group,
  DirectionalLight,
  HemisphereLight,
  PlaneGeometry,
  MeshStandardMaterial,
  CanvasTexture,
  FogExp2,
  LinearFilter,
  TextureLoader,
  Vector3,
  MeshLambertMaterial
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { ExtendPMREM } from '../../environment';
import { ObjectUtils, MathTool } from '../../utils';

export default class BaseViewer {
  constructor(owner, domElement) {
    this.owner = owner;
    this.domElement = domElement;
    this.scene = new Scene();
    this.scene.name = 'rules';
    this.camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.001, 1000);
    this.camera.position.set(0.1, 1, 3);

    this.renderer = new WebGLRenderer({
      antialias: true,
      alpha: true
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = 3;

    this.setSize();
    this.domElement.appendChild(this.renderer.domElement);

    const axesHelper = new AxesHelper(5);
    // axesHelper.position.y = 0.01;
    axesHelper.renderOrder = 999;
    this.scene.add(axesHelper);

    this.controls = new OrbitControls(this.camera, this.domElement);

    this.helpers = [];

    this.group = new Group();
    this.scene.add(this.group);
    this._extendPmrem = new ExtendPMREM(this.renderer);
    this.createEnvironment();

    this.helperMaterial = new MeshStandardMaterial({
      transparent: true,
      opacity: 0.75,
      // transmission: 1,
      // transmissionRoughness: 0.5,
      color: 0xffdd05,
      depthWrite: false,
      metalness: 0.0,
      roughness: 0.0,
      side: 2,
      emissive: 0x545454
    });

    this._rotation = [0, 0, 0];

    this.render();
  }

  /**
   * @description 设置/获取物体旋转
   * @param {Array<number>} value - 设置物体相对旋转（角度）
   */
  set rotation(value) {
    if (Array.isArray(value)) {
      const target = this.getTarget();
      if (target) {
        target.rotation.set(...MathTool.anglesToRadians(value.slice(0, 3)));
        this._rotation = [...value];

        ObjectUtils.utilsSetBoxLocal(this.object, undefined, undefined, true);
        this.helpers.forEach(el => {
          el._object._size = null;
          el._object._center = null;
        });
      }
    }
  }

  // 避免暴露后被直接修改
  get rotation() {
    const target = this.getTarget();
    return this._rotation || MathTool.radiansToAngles(target.rotation.toArray()).slice(0, 3);
  }

  getTarget() {
    return this.object?.rotateGroup || this.object?.children[0];
  }

  get helper() {
    return this.helpers[0];
  }

  createEnvironment() {
    this._extendPmrem.getEnvironmentMap(
      `${
        this.owner.publicPath ? `${this.owner.publicPath}version-test/assets` : 'public'
      }/rulesSource/potsdamer_platz_1k.hdr`,
      'hdr',
      envMap => {
        this.scene.environment = envMap;
        this.scene.environmentIntensity = 0.7;
      }
    );

    const bgColor = 'rgb(53, 53, 82)';
    this.renderer.setClearColor(bgColor, 1.0);

    // 添加环境光
    // const ambientLight = new AmbientLight(0x404040); // 柔和的白色光
    // this.scene.add(ambientLight);

    const hemisphereLight = new HemisphereLight(0xffffff, 0x000000, 0.5);
    this.scene.add(hemisphereLight);

    // 添加方向光
    const directionalLight = new DirectionalLight(0xffffff, 1); // 白色光
    directionalLight.position.set(5, 10, 7.5);

    // const d = 10;
    // directionalLight.castShadow = true;
    // directionalLight.shadow.camera.left = - d;
    // directionalLight.shadow.camera.right = d;
    // directionalLight.shadow.camera.top = d;
    // directionalLight.shadow.camera.bottom = - d;

    // directionalLight.shadow.camera.near = 1;
    // directionalLight.shadow.camera.far = 100;

    // directionalLight.shadow.mapSize.x = 1024;
    // directionalLight.shadow.mapSize.y = 1024;
    this.scene.add(directionalLight);

    const planeGeometry = new PlaneGeometry(25, 25);
    planeGeometry.rotateX(-Math.PI / 2);
    const texture = this.createTexture();
    const ground = new Mesh(
      planeGeometry,
      new MeshStandardMaterial({
        map: texture,
        transparent: true,
        color: 0x9a9a9a
      })
    );
    ground.receiveShadow = true;

    this.scene.add(ground);

    this.scene.fog = new FogExp2(bgColor, 0.0001);
  }

  createTexture() {
    const texture = new TextureLoader().load(
      `${
        this.owner.publicPath ? `${this.owner.publicPath}version-test/assets` : 'public'
      }/rulesSource/ground.png`
    );

    return texture;
  }

  clear() {
    this.helpers.forEach(el => {
      el.visible = false;
    });
    this.group.traverse(el => {
      if (el.geometry) {
        el.geometry.dispose();
      }

      if (el.material && el.material.dispose) {
        el.material.dispose();
      }
    });

    this.group.clear();
  }

  setSize() {
    const w = this.domElement.clientWidth;
    const h = this.domElement.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  set object(object) {
    this._object = object;

    if (!this.object.boxLocal || this.object.boxLocal.isEmpty()) {
      ObjectUtils.utilsSetBoxLocal(object);
    }
  }

  get object() {
    return this._object;
  }

  add(object) {
    if (!object) return;
    this.clear();
    const group = new Group();
    object.name = 'rotate';
    group.add(object);
    this.object = group;
    this.object.rotateGroup = object;
    this.group.add(group);
  }

  showHelper(object = this.object, helper = this.helper, box) {
    // eslint-disable-next-line no-param-reassign
    helper.visible = true;

    const _box = box || object.boxLocal;

    if (!object._size) object._size = _box.getSize(new Vector3());
    if (!object._center) object._center = _box.getCenter(new Vector3());

    helper.scale.copy(object._size).multiplyScalar(1.01);
    helper.position.copy(object._center);
  }

  onBeforeRender() {}

  render() {
    requestAnimationFrame(this.render.bind(this));
    this.onBeforeRender();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.clear();
  }
}
