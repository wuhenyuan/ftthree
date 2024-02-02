import { Scene, Mesh, BufferGeometry, BufferAttribute, Camera } from 'three';

// const dummyCamera = new Camera();
let geometry = null;
/**
 *
 */
function getFullscreenTriangle() {
  if (geometry === null) {
    const e = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
    const t = new Float32Array([0, 0, 2, 0, 0, 2]);
    geometry = new BufferGeometry();
    // eslint-disable-next-line no-unused-expressions
    geometry.setAttribute
      ? (geometry.setAttribute('position', new BufferAttribute(e, 3)),
        geometry.setAttribute('uv', new BufferAttribute(t, 2)))
      : (geometry.addAttribute('position', new BufferAttribute(e, 3)),
        geometry.addAttribute('uv', new BufferAttribute(t, 2)));
  }
  return geometry;
}

class Pass {
  constructor(e = 'Pass', t = new Scene(), i = new Camera()) {
    this.name = e;
    this.scene = t;
    this.camera = i;
    this.screen = null;
    this.rtt = !0;
    this.needsSwap = !0;
    this.needsDepthTexture = !1;
    this.enabled = !0;
  }

  get renderToScreen() {
    return !this.rtt;
  }

  set renderToScreen(e) {
    if (this.rtt === e) {
      const t = this.getFullscreenMaterial();
      if (t !== null) {
        t.needsUpdate = !0;
        this.rtt = !e;
      }
    }
  }

  getFullscreenMaterial() {
    return this.screen !== null ? this.screen.material : null;
  }

  setFullscreenMaterial(e) {
    let t = this.screen;
    // eslint-disable-next-line no-unused-expressions
    t !== null ? (t.material = e) : (t = new Mesh(getFullscreenTriangle(), e));
    t.frustumCulled = !1;
    if (this.scene === null) {
      this.scene = new Scene();
    }
    this.scene.add(t);
    this.screen = t;
  }

  getDepthTexture() {
    return null;
  }

  setDepthTexture() {}

  render() {
    throw new Error('Render method not implemented!');
  }

  // eslint-disable-next-line no-unused-vars
  setSize(e, t) {}

  // eslint-disable-next-line no-unused-vars
  initialize(e, t, i) {}

  dispose() {
    const e = this.getFullscreenMaterial();
    if (e !== null) e.dispose();
    // eslint-disable-next-line no-restricted-syntax
    for (const material of Object.keys(this)) {
      const t = this[material];
      if (t !== null && typeof t.dispose === 'function') {
        if (t instanceof Scene) {
          this[e].dispose();
        }
      }
    }
  }
}

export default Pass;
