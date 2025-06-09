import { ShaderMaterial, UniformsUtils, PlaneGeometry, Mesh } from 'three';

// depth深度图可视化
const depthViewMaterial = new ShaderMaterial({
  uniforms: UniformsUtils.merge([
    {
      tDepth: { value: null }, // 设置 depthTexture
      cameraNear: { value: 0.1 }, // 设定摄像机 near
      cameraFar: { value: 1000 } // 设定摄像机 far
    }
  ]),
  name: 'depthViewMaterial',
  depthWrite: false,
  depthTest: false,
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    #include <packing>
    varying vec2 vUv;
    uniform sampler2D tDepth;
    uniform float cameraNear;
    uniform float cameraFar;

float readDepth( sampler2D depthSampler, vec2 coord ) {
    float fragCoordZ = texture2D( depthSampler, coord ).x;
    float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
    return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
}

void main() {
    //vec3 diffuse = texture2D( tDiffuse, vUv ).rgb;
    float depth = readDepth( tDepth, vUv );

    gl_FragColor.rgb = 1.0 - vec3( depth );
    gl_FragColor.a = 1.0;
}
  `
});

//
function createDepthPlane(scene, camera, depthTexture) {
  const plane = new PlaneGeometry(100, 100);
  const mesh = new Mesh(plane, depthViewMaterial);
  mesh.position.x = 10;
  mesh.position.y = 10;
  mesh.position.z = 100;
  mesh.rotation.y = Math.PI;
  depthViewMaterial.onBeforeRender = () => {
    depthViewMaterial.uniforms.tDepth.value = this.depthRenderer.getNonLinearDepthTexture();
    depthViewMaterial.uniforms.cameraNear.value = this.cameraClip.x;
    depthViewMaterial.uniforms.cameraFar.value = this.cameraClip.y;
  };
  scene.add(mesh);
}

export default { depthViewMaterial, createDepthPlane };
