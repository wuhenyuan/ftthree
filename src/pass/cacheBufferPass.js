
import { ShaderMaterial,WebGLRenderTarget,LinearFilter } from 'three';
import { Pass } from 'postprocessing';
/**
 * @description 后处理设置缓存缓冲区
 */
class CacheBufferPass extends Pass {
    constructor(enable = true) {
        super("CacheBufferPass");
        const material = new ShaderMaterial({
            type: "CacheBufferMaterial",
            uniforms: {
                inputBuffer: { value: null },
                opacity: { value: 1.0 },
            },
            fragmentShader: "#ifdef FRAMEBUFFER_PRECISION_HIGH\n\n        uniform mediump sampler2D inputBuffer;\n    \n    #else\n    \n        uniform lowp sampler2D inputBuffer;\n    \n    #endif\n    \n    uniform float opacity;\n    \n    varying vec2 vUv;\n    \n    void main() {\n    \n        vec4 texel = texture2D(inputBuffer, vUv);\n        gl_FragColor = opacity * texel;\n    \n        #include <encodings_fragment>\n    \n    }",
            vertexShader: "varying vec2 vUv;\n\n        void main() {\n        \n            vUv = position.xy * 0.5 + 0.5;\n            gl_Position = vec4(position.xy, 1.0, 1.0);\n        \n        }",
            blending: 0,
            depthWrite: false,
            depthTest: false
        });
        this.setFullscreenMaterial(material);
        this.needsSwap = !0;
        this.cacheBuffer = new WebGLRenderTarget(1, 1, {
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            stencilBuffer: !1,
            depthBuffer: !1
        });
        this.cacheBuffer.texture.name = "CacheBuffer.Target";
        this.cacheExpired = !0;
        this.resize = enable;
    }

    // eslint-disable-next-line consistent-return
    render(renderer, readBuffer, writeBuffer, /* , deltaTime, maskActive */) {
        // eslint-disable-next-line no-return-assign
        if (!this.cacheEnabled) return this.cacheExpired = !0;
        this.getFullscreenMaterial().uniforms.inputBuffer.value = writeBuffer.texture;
        renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
        // eslint-disable-next-line no-void
        void renderer.render(this.scene, this.camera);
        if (this.cacheExpired)
            this.getFullscreenMaterial().uniforms.inputBuffer.value = writeBuffer.texture;
        renderer.setRenderTarget(this.renderToScreen ? null : this.cacheBuffer);
        renderer.render(this.scene, this.camera);
        this.cacheExpired = !1;
        this.getFullscreenMaterial().uniforms.inputBuffer.value = this.cacheBuffer.texture;
        renderer.setRenderTarget(this.renderToScreen ? null : readBuffer);
        renderer.render(this.scene, this.camera);
    }

    setSize(width, height) {
        if (this.resize) {
            const i = Math.max(width, 1);
            const n = Math.max(height, 1);
            this.cacheBuffer.setSize(i, n)
        }
    }

}

export default CacheBufferPass;