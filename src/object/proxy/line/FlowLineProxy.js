import OverlayLineProxy from '../OverlayLineProxy';

export default class FlowLineProxy extends OverlayLineProxy {
  static type = 'FlowLine';

  constructor(app, params) {
    super(app, params);
    this.isFlowLine = true;
    this._removed = false;
  }

  /**
   * 设置/获取朝向镜头
   */
  set faceCamera(value) {
    this.style.faceCamera = Number(value) || 0;
    if (!this.node.line) return;
    this.node.lineMaterialBottom.faceCamera = Number(value) || 0;
    this.node.lineMaterialTop.faceCamera = Number(value) || 0;
    this.node.arrowMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometryBottom.faceCamera = Number(value) || 0;
    this.node.lineGeometryTop.faceCamera = Number(value) || 0;
    this.node.arrowMaterial.faceCamera = Number(value) || 0;
    this.node.lineGeometryBottom.points = this.style.path;
    this.node.lineGeometryTop.points = this.style.path;
    this.node.arrowMaterial.points = this.style.path;
  }

  get faceCamera() {
    return this.style.faceCamera;
  }

  createFlowLine() {
    const { name, id, width, path, radius, speed, faceCamera, glow, ...style } = this.data;
    this.speed = speed;
    this.style = { ...style, map: this.texture, arrowMap: this.arrowTexture, path, width };

    this.width = width;
    this.radius = radius || [];
    this.faceCamera = Number(faceCamera) || 0;
    this.path = path;
    this.glow = glow;
    this.node.resolution = this.app.size;
    this.node.lineMaterialTop.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.node.lineMaterialBottom.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.node.arrowMaterial.uniforms.resolution.value.set(this.app.size[0], this.app.size[1]);
    this.app.animationManager.regist(`${name}Update_${id}`, this.update.bind(this));
  }

  loadFlowLine() {}

  shouldDeserialize() {}

  /**
   *  序列化方法
   */
  serialize() {} //

  /**
   * 反序列化方法
   *
   * @param data
   */
  async deserialize(data) {
    if (data.map && (data.map !== this.map || !this.node)) {
      const node = this.objects.createNode(data.type);
      this.node = node;
      if (node) {
        super.load(data.map, data.arrowMap);
        if (node.isReady()) {
          super.deserialize(data);
          this.data = data;
          this.createFlowLine();
        }
      }
    }
  }

  update() {
    if (!this.node?.line) return;
    this.node.lineMaterialTop.uniforms.offset.value.x -=
      this.speed * this.node.line.clock.getDelta();
  }
}
