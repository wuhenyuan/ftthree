import { Pass } from "postprocessing";
import { Vector4,Vector3 } from "three";

export default class FlowPass extends Pass {
    constructor(scene,camera) {
       super('FlowPass');

  /** @type {Vector3} 光的原点，世界坐标系下 */
        this.lightOrigin = new Vector3( 0.0, 0.0, 0.0 );
        /** @type {Vector4} 光的颜色 */
        this.lightColor = new Vector4( 0.27843139, 0.98823529, 0.90588236, 1.0 );
        /** @type {number} 光强 */
        this.lightIntensity = 0.9;
        /** @type {Object3D[]} 要添加扫光效果的物体 */
        this.selectedObjects = [];

        /** @private @type {THREE.Scene} */
        this._scene = scene;
        /** @private @type {THREE.Camera} */
        this._camera = camera;

        /** @private @type {FullScreenQuad} */
        // this._fsQuad = new FullScreenQuad();


        /** @private @type {Map<THREE.Object3D, THREE.Material>} */
        this._objectMaterials = new Map();

        

    }
}

