import {
  WebGLRenderTarget,
  LinearFilter,
  UnsignedByteType,
  RGBFormat,
  BufferGeometry,
  BufferAttribute
} from 'three';
import EdgeBlurMaterial from './edgeBlurMaterial';
import Resizer from './resizer';
import Pass from './pass';

const KernelSize = {
  VERY_SMALL: 0,
  SMALL: 1,
  MEDIUM: 2,
  LARGE: 3,
  VERY_LARGE: 4,
  HUGE: 5
};

class EdgeBlurPass extends Pass {
  constructor({
    radius: e = 0.8,
    scale: t = 1,
    resolutionScale: i = 1,
    width: n = Resizer.AUTO_SIZE,
    height: r = Resizer.AUTO_SIZE,
    kernelSize: a = KernelSize.LARGE
  } = {}) {
    super('EdgeBlurPass');
    this.renderTargetA = new WebGLRenderTarget(1, 1, {
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      stencilBuffer: !1,
      depthBuffer: !1
    });
    this.renderTargetA.texture.name = 'Blur.Target.A';
    this.renderTargetB = this.renderTargetA.clone();
    this.renderTargetB.texture.name = 'Blur.Target.B';
    this.resolution = new Resizer(this, n, r, i);
    this.edgeBlurMaterial = new EdgeBlurMaterial();
    this.edgeBlurMaterial.uniforms.radius.value = e;
    this.edgeBlurMaterial.uniforms.scale.value = t;
    this.ditheredEdgeBlurMaterial = new EdgeBlurMaterial();
    this.ditheredEdgeBlurMaterial.dithering = !0;
    this.dithering = !1;
    this.kernelSize = a;
  }

  get width() {
    return this.resolution.width;
  }

  set width(e) {
    this.resolution.width = e;
  }

  get height() {
    return this.resolution.height;
  }

  set height(e) {
    this.resolution.height = e;
  }

  get scale() {
    return this.edgeBlurMaterial.uniforms.scale.value;
  }

  set scale(e) {
    this.edgeBlurMaterial.uniforms.scale.value = e;
    this.ditheredEdgeBlurMaterial.uniforms.scale.value = e;
  }

  get kernelSize() {
    return this.edgeBlurMaterial.kernelSize;
  }

  set kernelSize(e) {
    this.edgeBlurMaterial.kernelSize = e;
    this.ditheredEdgeBlurMaterial.kernelSize = e;
  }

  get radius() {
    return this.edgeBlurMaterial.uniforms.radius.value;
  }

  set radius(e) {
    this.edgeBlurMaterial.uniforms.radius.value = e;
  }

  getFullscreenTriangle() {
    const geometry = new BufferGeometry();
    const e = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
    const t = new Float32Array([0, 0, 2, 0, 0, 2]);
    // eslint-disable-next-line no-unused-expressions
    geometry.setAttribute
      ? (geometry.setAttribute('position', new BufferAttribute(e, 3)),
        geometry.setAttribute('uv', new BufferAttribute(t, 2)))
      : (geometry.addAttribute('position', new BufferAttribute(e, 3)),
        geometry.addAttribute('uv', new BufferAttribute(t, 2)));
    return geometry;
  }

  render(e, t, i) {
    const a = this.scene;
    const o = this.camera;
    const s = this.renderTargetA;
    const l = this.renderTargetB;
    let c = this.edgeBlurMaterial;
    let h = c.uniforms;
    const u = c.getKernel();
    let d;
    let p;
    let f;
    let m = t;
    for (this.setFullscreenMaterial(c), p = 0, f = u.length - 1; p < f; ++p) {
      d = (1 && p) === 0 ? s : l;
      h.kernel.value = u[p];
      h.inputBuffer.value = m.texture;
      e.setRenderTarget(d);
      e.render(a, o);
      m = d;
    }
    this.dithering = this.ditheredEdgeBlurMaterial;
    c = this.ditheredEdgeBlurMaterial;
    h = c.uniforms;
    this.setFullscreenMaterial(c);
    h.kernel.value = u[p];
    h.inputBuffer.value = m.texture;
    e.setRenderTarget(this.renderToScreen ? null : i);
    e.render(a, o);
  }

  setSize(e, t) {
    const i = this.resolution;
    i.base.set(e, t);
    const n = i.width;
    const r = i.height;
    this.renderTargetA.setSize(n, r);
    this.renderTargetB.setSize(n, r);
    this.edgeBlurMaterial.setTexelSize(1 / n, 1 / r);
    this.ditheredEdgeBlurMaterial.setTexelSize(1 / n, 1 / r);
  }

  initialize(e, t, i) {
    if (
      (t || i !== UnsignedByteType || this.renderTargetA.texture.format === RGBFormat,
      this.renderTargetB.texture.format === RGBFormat ||
        (i !== 0 && this.renderTargetA.texture.type === i) ||
        this.renderTargetB.texture.type === i,
      i !== UnsignedByteType)
    ) {
      const es = this.edgeBlurMaterial;
      const ts = this.ditheredEdgeBlurMaterial;
      es.defines.FRAMEBUFFER_PRECISION_HIGH = '1';
      ts.defines.FRAMEBUFFER_PRECISION_HIGH = '1';
    }
  }

  static get AUTO_SIZE() {
    return Resizer.AUTO_SIZE;
  }
}

export default EdgeBlurPass;
