import * as THREE from 'three';
// import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Pass } from 'pmndrs/postprocessing/index.js';
import { CopyShader } from 'three/addons/shaders/CopyShader.js';

let flowMapPatternTexture;
new THREE.TextureLoader().load( './ring_origin.png', texture => {
  flowMapPatternTexture = texture;
  flowMapPatternTexture.wrapS = THREE.RepeatWrapping;
  flowMapPatternTexture.wrapT = THREE.RepeatWrapping;
  flowMapPatternTexture.magFilter = THREE.LinearFilter;
  flowMapPatternTexture.minFilter = THREE.LinearFilter;
} );
/**
 * 
 * @param {THREE.WebGLRenderer} renderer 
 * @param {THREE.WebGLRenderTarget} renderTarget 
 * @param {THREE.Texture} patternTexture 
 * @param {THREE.Matrix3} uvMatrix 
 * @param {THREE.Vector4} blendColor 
 * @param {number} intensity 
 * @returns 
 */
function updateFlowTextureRT(renderer, renderTarget, patternTexture, uvMatrix, blendColor, intensity) {
    const widthRTT = renderTarget.width;
    const heightRTT = renderTarget.height;
    const cameraRTT = new THREE.OrthographicCamera( - widthRTT / 2, widthRTT / 2, heightRTT / 2, - heightRTT / 2, - 10000, 10000);
    cameraRTT.position.z = 100;

    const materialRTT = new THREE.ShaderMaterial( {
    uniforms: {
        image: { value: patternTexture },
        uvMatrix: { value: uvMatrix },
        shape: { value: 1 },
        blend: { value: blendColor },
        intensity: { value: intensity },
    },
    vertexShader: /*glsl*/`
        varying vec2 vUv;
        void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        vUv = gl_Position.xy / gl_Position.w / 2.0;
        }
    `,
    fragmentShader: /*glsl*/`
        precision highp float;
        precision highp int;
        const float pi2 = 6.2831853;
        uniform sampler2D image;
        uniform mat3 uvMatrix; // (0.8, 3.0, 1.0)
        uniform int shape; // 1
        uniform vec4 blend; // 0.27843139, 0.98823529, 0.90588236, 1.00000000
        uniform float intensity; // 0.9
        varying vec2 vUv;
        void main() {
        vec2 uv;
        float angle = atan(vUv.y, vUv.x) / pi2 + 0.5;
        if (shape == 0) {
            uv = vUv + 0.5;
        } else if (shape == 1) {
            uv = vec2(length(vUv) * 2.0, angle);
        } else {
            float step = 1.0 / float(shape + 1);
            float modAngle = mod(angle, step) - step * 0.5;
            uv = vec2(length(vUv) * 2.0 * cos(modAngle * pi2) , angle);
        }
        vec4 color = texture2D(image, vec2((uvMatrix * vec3(uv, 1.0)).xy));// * blend;
        gl_FragColor = color * color.a;// * intensity;
        }
    `,
    } );

    const planeRTT = new THREE.PlaneGeometry( widthRTT, heightRTT );
    const quadRTT = new THREE.Mesh( planeRTT, materialRTT );
    quadRTT.position.z = - 100;

    const sceneRTT = new THREE.Scene();
    sceneRTT.add( quadRTT );

    const originalRT = renderer.getRenderTarget();
    renderer.setRenderTarget( renderTarget );
    renderer.clear();
    renderer.render( sceneRTT, cameraRTT );
    renderer.setRenderTarget( originalRT );

    materialRTT.dispose();
    planeRTT.dispose();

    return renderTarget;
}

/**
 * 支持选择的物体类型
 * @param {THREE.Object3D} object 
 * @returns 
 */
function isSupportedObject( object ) {

    // return object.material && object.geometry;
    return object.isMesh || object.isSprite  || object.isPoints || object.isLine || object.isLineSegments || object.isLineLoop;

}

class FlowPass extends Pass {
    constructor( renderer, scene, camera ) {
        super();

        /** @type {THREE.Vector3} 光的原点，世界坐标系下 */
        this.lightOrigin = new THREE.Vector3( 0.0, 0.0, 0.0 );
        /** @type {THREE.Vector4} 光的颜色 */
        this.lightColor = new THREE.Vector4( 0.27843139, 0.98823529, 0.90588236, 1.0 );
        /** @type {number} 光强 */
        this.lightIntensity = 0.9;
        /** @type {THREE.Object3D[]} 要添加扫光效果的物体 */
        this.selectedObjects = [];

        /** @private @type {THREE.Scene} */
        this._scene = scene;
        /** @private @type {THREE.Camera} */
        this._camera = camera;

        /** @private @type {FullScreenQuad} */
        this._fsQuad = new FullScreenQuad();


        /** @private @type {Map<THREE.Object3D, THREE.Material>} */
        this._objectMaterials = new Map();

        /** @private @type {THREE.MeshDepthMaterial} */
        this._selectedObjectsMaterial = new THREE.MeshDepthMaterial();
        {
            this._selectedObjectsMaterial.name = 'FlowPass.selectedObjectsMaterial';
            this._selectedObjectsMaterial.stencilWrite = true;
            this._selectedObjectsMaterial.stencilFuncMask = 0xff;
            this._selectedObjectsMaterial.stencilWriteMask = 0xff;
            this._selectedObjectsMaterial.stencilRef = 0x01;
            this._selectedObjectsMaterial.stencilFunc = THREE.AlwaysStencilFunc;
            this._selectedObjectsMaterial.stencilFail = THREE.KeepStencilOp;
            this._selectedObjectsMaterial.stencilZFail = THREE.KeepStencilOp;
            this._selectedObjectsMaterial.stencilZPass = THREE.ReplaceStencilOp;
    
            this._selectedObjectsMaterial.depthPacking = THREE.RGBADepthPacking;
            this._selectedObjectsMaterial.blending = THREE.NoBlending;
        }

        /** @private @type {THREE.MeshDepthMaterial} */
        this._nonSelectedObjectsMaterial = new THREE.MeshDepthMaterial();
        {
            this._nonSelectedObjectsMaterial.name = 'FlowPass.nonSelectedObjectsMaterial';
            this._nonSelectedObjectsMaterial.stencilWrite = this._selectedObjectsMaterial.stencilWrite;
            this._nonSelectedObjectsMaterial.stencilFuncMask = this._selectedObjectsMaterial.stencilFuncMask;
            this._nonSelectedObjectsMaterial.stencilWriteMask = this._selectedObjectsMaterial.stencilWriteMask;
            this._nonSelectedObjectsMaterial.stencilRef = 0x02;
            this._nonSelectedObjectsMaterial.stencilFunc = this._selectedObjectsMaterial.stencilFunc;
            this._nonSelectedObjectsMaterial.stencilFail = this._selectedObjectsMaterial.stencilFail;
            this._nonSelectedObjectsMaterial.stencilZFail = this._selectedObjectsMaterial.stencilZFail;
            this._nonSelectedObjectsMaterial.stencilZPass = this._selectedObjectsMaterial.stencilZPass;
    
            this._nonSelectedObjectsMaterial.depthPacking = this._selectedObjectsMaterial.depthPacking;
            this._nonSelectedObjectsMaterial.blending = this._selectedObjectsMaterial.blending
        }

        const size = renderer.getSize( new THREE.Vector2() );
        /** @private @type {number} */
        const pixelRatio = renderer.getPixelRatio();
        const width = size.width;
        const height = size.height;
        const rtWidth = width * pixelRatio;
        const rtHeight = height * pixelRatio;

        /** @private @type {THREE.WebGLRenderTarget} */
        this._maskRenderTarget = new THREE.WebGLRenderTarget( rtWidth, rtHeight );
        this._maskRenderTarget.texture.name = 'FlowPass._maskRenderTarget.texture';
        this._maskRenderTarget.texture.minFilter = THREE.NearestFilter;
        this._maskRenderTarget.texture.magFilter = THREE.NearestFilter;
        this._maskRenderTarget.texture.generateMipmaps = false;
        this._maskRenderTarget.stencilBuffer = true;
        this._maskRenderTarget.depthTexture = new THREE.DepthTexture(this._width * this._pixelRatio, this._height * this._pixelRatio);
        this._maskRenderTarget.depthTexture.name = 'FlowPass._maskRenderTarget.depthTexture';
        this._maskRenderTarget.depthTexture.format = THREE.DepthStencilFormat;
        this._maskRenderTarget.depthTexture.type = THREE.UnsignedInt248Type;

        /** @private @type {THREE.WebGLRenderTarget} */
        this._flowRenderTarget = new THREE.WebGLRenderTarget( rtWidth, rtHeight, {
            stencilBuffer: true,
            depthTexture: this._maskRenderTarget.depthTexture,
        } );
        this._flowRenderTarget.texture.name = 'FlowPass._flowRenderTarget.texture';
        this._flowRenderTarget.texture.minFilter = THREE.NearestFilter;
        this._flowRenderTarget.texture.magFilter = THREE.NearestFilter;
        this._flowRenderTarget.texture.generateMipmaps = false;

        /** @private @type {number} */
        this._animationStartTime = -1.0;
        /** @private @type {THREE.WebGLRenderTarget} */
        this._flowTextureRT = new THREE.WebGLRenderTarget( 4096, 4096 );
        /** @private @type {boolean} */
        this._flowTextureRTNeedUpdate = true;

        /** @private @type {THREE.ShaderMaterial} */
        this._flowMaterial = new THREE.ShaderMaterial( {
            depthTest: false,

            stencilWrite: true,
            stencilFuncMask: 0xff,
            stencilWriteMask: 0xff,
            stencilRef: this._selectedObjectsMaterial.stencilRef,
            stencilFunc: THREE.EqualStencilFunc,
            stencilFail: THREE.KeepStencilOp,
            stencilZFail: THREE.KeepStencilOp,
            stencilZPass: THREE.KeepStencilOp,

            uniforms: {
                uDepthTexture: { value: null },
                uInvViewProjection: { value: new THREE.Matrix4() },
                uFlowMatrix: { value: new THREE.Matrix4().makeScale(0.0, 0.0, 0.0) },
                uLightOrigin: { value: this.lightOrigin },

                uFlowTexture: { value: null },
                uFlowEnabled: { value: false },
                uLightColor: { value: this.lightColor },
                uLightIntensity: { value: this.lightIntensity },
            },
            vertexShader: /* glsl */`

                varying vec2 vUv;

                void main() {

                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

                }
            `,
            fragmentShader: /* glsl */`
                #include <packing>

                uniform sampler2D uDepthTexture;
                uniform mat4 uInvViewProjection;
                uniform mat4 uFlowMatrix;
                uniform vec3 uLightOrigin;

                uniform sampler2D uFlowTexture;
                uniform bool uFlowEnabled;
                uniform vec4 uLightColor;
                uniform float uLightIntensity;

                varying vec2 vUv;

                void main() {

                    float depth = unpackRGBAToDepth(texture2D( uDepthTexture, vUv ));
            // #ifdef USE_LOGDEPTHBUF
            //     #ifdef USE_LOGDEPTHBUF_EXT
            //         gl_FragColor = vec4(0, 1, 0, 1);return;
            //     #endif
            // #endif
            // depthTexture 的才可能是 log depth，packed colorTexture 的不是 log depth，打包的是 gl_Position.zw 的值
            // 所以这里解包出来的深度总是 non-log 的，见 MeshDepthMaterial, depth.glsl.js, logdepthbuf_fragment.glsl.js

                    vec4 NDC = vec4(vec3(vUv, depth) * 2.0 - 1.0, 1.0);
                    vec4 worldPos = uInvViewProjection * NDC;
                    worldPos /= worldPos.w;

                    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);

                    vec4 flowUVLocal = uFlowMatrix * (worldPos - vec4(uLightOrigin, 1));
                    vec2 vFlowUV = vec2(flowUVLocal.x, -flowUVLocal.y + flowUVLocal.z) + 0.5;
                    bool needBlendFlowTexture =
                        uFlowEnabled &&
                        all(greaterThan(vFlowUV, vec2(0.0))) &&
                        all(lessThan(vFlowUV, vec2(1.0)));
                    vec4 flowTexel = texture2D(uFlowTexture, vFlowUV);
                    if (needBlendFlowTexture) {
                        gl_FragColor.rgb += flowTexel.rgb * uLightColor.rgb * uLightIntensity;
                        // gl_FragColor.rgb = vec3(vFlowUV, 0);
                    }

                }
            `,

        } );

        /** @private @type {THREE.ShaderMaterial} */
        this._compositeMaterial = new THREE.ShaderMaterial( {
            uniforms: {
                sceneColor: { value: null },
                flowColor: { value: null },
            },
            vertexShader: CopyShader.vertexShader,
            fragmentShader: /* glsl */`

                uniform sampler2D sceneColor;
                uniform sampler2D flowColor;

                varying vec2 vUv;

                void main() {

                    gl_FragColor = texture2D( sceneColor, vUv );
                    gl_FragColor.rgb += texture2D( flowColor, vUv ).rgb;

                }
            `,
            blending: THREE.NoBlending,
            depthTest: false,
            depthWrite: false,
            // transparent: true
        } );

    }

    /** @private */
    _updateMaterialOfSelectedObjects( inMaterial ) {

        const materials = this._objectMaterials;

        function materialChangeCallBack( object ) {

            if ( isSupportedObject( object ) ) {

                if ( ! materials.get( object ) ) {
                    materials.set( object, object.material );
                }

                object.material = inMaterial ? inMaterial : materials.get( object );

            }

        }

        for ( let i = 0; i < this.selectedObjects.length; i ++ ) {

            const selectedObject = this.selectedObjects[ i ];
            selectedObject.traverse( materialChangeCallBack );

        }

    }

    /** @private */
    _updateMaterialOfNonSelectedObjects( inMaterial ) {

        const materials = this._objectMaterials;
        const supportedObjects = [];

        function gatherSupportedObjects( object ) {

            if ( isSupportedObject( object ) ) supportedObjects.push( object );

        }

        for ( let i = 0; i < this.selectedObjects.length; i ++ ) {

            const selectedObject = this.selectedObjects[ i ];
            selectedObject.traverse( gatherSupportedObjects );

        }

        function materialChangeCallBack( object ) {

            if ( isSupportedObject( object ) ) {

                let bNotFoundInSupportedObjects = true;

                for ( let i = 0; i < supportedObjects.length; i ++ ) {

                    const supportedObjectId = supportedObjects[ i ].id;

                    if ( supportedObjectId === object.id ) {

                        bNotFoundInSupportedObjects = false;
                        break;

                    }

                }

                if ( bNotFoundInSupportedObjects ) { // This object is non selected

                    if ( ! materials.get( object ) ) {
                        materials.set( object, object.material );
                    }

                    const originalMaterial = materials.get( object );

                    object.material = inMaterial ? inMaterial : originalMaterial;

                }

            }

        }

        this._scene.traverse( materialChangeCallBack );

    }

    /**
     * @private
     * @param {THREE.WebGLRenderer} renderer 
     * @param {THREE.WebGLRenderTarget} readBuffer 
     * @param {THREE.WebGLRenderTarget} writeBuffer 
     */
    render( renderer, readBuffer, writeBuffer ) {
        renderer.setRenderTarget( this._flowRenderTarget );
        renderer.setClearColor( 0x000000, 1 );
        renderer.clearColor();

        // Save state
        const originalAutoClear = renderer.autoClear;
        const originalBackground = this._scene.background;
        const originalShadowMapEnabled = renderer.shadowMap.enabled;
        renderer.autoClear = false;
        this._scene.background = undefined;
        renderer.shadowMap.enabled = false;

        const animationElapseSeconds = ( performance.now() - this._animationStartTime ) / 1000.0;
        const t = animationElapseSeconds;
        const radius = this.animateTimingFunc( t );
        // console.log(t.toFixed(3), '=>', radius.toFixed(2));

        if ( this.selectedObjects.length > 0 && radius >= 0.0 ) {
            if ( this._flowTextureRTNeedUpdate && flowMapPatternTexture ) {
                updateFlowTextureRT(
                    renderer,
                    this._flowTextureRT,
                    flowMapPatternTexture,
                    new THREE.Matrix3().fromArray( [ 0.8, 0.0, 0.0, 0.0, 3.0, 0.0, 0.0, 0.0, 1.0 ] ),
                    this.lightColor,
                    this.lightIntensity,
                );
                this._flowTextureRTNeedUpdate = false;
            }

            // 1. pack depth to color buffer and render object mask to stencil buffer
            this._updateMaterialOfSelectedObjects( this._selectedObjectsMaterial );
            this._updateMaterialOfNonSelectedObjects( this._nonSelectedObjectsMaterial );

            renderer.setRenderTarget( this._maskRenderTarget );
            renderer.setClearColor( 0xffffff, 1 );
            renderer.clear(true, true, true);
            renderer.render( this._scene, this._camera );

            // 2. only render pixels which match object mask as "flow RT"
            const flowMatrixScale = 1.0 / radius / 4.0;
            this._flowMaterial.uniforms.uFlowMatrix.value.makeScale( flowMatrixScale, 0.0, flowMatrixScale );

            this._flowMaterial.uniforms.uFlowTexture.value = this._flowTextureRT.texture;

            this._flowMaterial.uniforms.uFlowEnabled.value = this._animationStartTime > 0.0;

            this._flowMaterial.uniforms.uLightIntensity.value = this.lightIntensity;
            this._flowMaterial.uniforms.uLightColor.value = this.lightColor;
            this._flowMaterial.uniforms.uInvViewProjection.value.multiplyMatrices( this._camera.matrixWorld, this._camera.projectionMatrixInverse );

            this._flowMaterial.uniforms.uDepthTexture.value = this._maskRenderTarget.texture;
            renderer.setRenderTarget( this._flowRenderTarget );
            this._fsQuad.material = this._flowMaterial;
            this._fsQuad.render( renderer );

            this._updateMaterialOfSelectedObjects();
            this._updateMaterialOfNonSelectedObjects();
            this._objectMaterials.clear();
        }

        // 3. composite scene color and "flow RT"
        renderer.setRenderTarget( this.renderToScreen ? null : writeBuffer );
        this._compositeMaterial.uniforms.sceneColor.value = readBuffer.texture;
        this._compositeMaterial.uniforms.flowColor.value = this._flowRenderTarget.texture;
        this._fsQuad.material = this._compositeMaterial;
        this._fsQuad.render( renderer );

        // Restore state
        renderer.autoClear = originalAutoClear;
        this._scene.background = originalBackground;
        renderer.shadowMap.enabled = originalShadowMapEnabled;

    }

    /**
     * 触发扫光动画
     * @param {number} maxRadius 扫光最大半径
     * @param {number} duration 动画持续时间
     */
    dropLight(maxRadius = 10.0, duration = 1.0) {
        // 如果你不想要这个动画，则可以自定义动画，见 `startAnimation` 方法
        this.animateTimingFunc = t => {
            if (t > duration) {
                return -1;
            }

            t /= duration;

            // https://www.desmos.com/calculator/cws2c03qpm
            const x = Math.pow(t, 3.5);

            return maxRadius * x;
        };

        this.startAnimation();
    }

    /**
     * 启动动画。如果想要完全自定义动画，则可以仿照 `dropLight` 方法：修改 `animateTimingFunc` 方法，然后调用 `startAnimation` 方法
     */
    startAnimation() {
        this._animationStartTime = performance.now();
    }

    /**
     * 如果想要自定义动画速度，则可以重置该函数
     * @param {number} t 动画触发的时间，单位为秒
     * @returns {number} 半径的距离，单位为场景单位，如果返回负数则不渲染扫光动画
     */
    animateTimingFunc(t) {
        return -1;
    }

    /** @private */
    setSize( width, height ) {
        this._maskRenderTarget.setSize( width, height );
        this._flowRenderTarget.setSize( width, height );
    }

    dispose() {
        this._maskRenderTarget.dispose();
        this._flowRenderTarget.dispose();
        this._flowTextureRT.dispose();
        this._fsQuad.dispose();

        this._selectedObjectsMaterial.dispose();
        this._nonSelectedObjectsMaterial.dispose();
        this._flowMaterial.dispose();
        this._compositeMaterial.dispose();

        this._objectMaterials.clear();
    }
};

export default FlowPass;