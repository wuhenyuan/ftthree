import { ShaderChunk } from 'three';

export default function patchProjectVertexShader() {
  if (ShaderChunk.PROJECT_VERTEX_PATCH_SIGN) return;

  ShaderChunk.project_vertex = /* glsl */`
vec4 mvPosition;

// Billboard for small quads/icons
#ifdef FACECAMERA
    vec3 scale;
    scale.x = length(modelViewMatrix[0].xyz);
    scale.y = length(modelViewMatrix[1].xyz);
    scale.z = length(modelViewMatrix[2].xyz);
    mat4 viewNoRot = modelViewMatrix;
    viewNoRot[0].xyz = vec3(scale.x, 0.0, 0.0);
    viewNoRot[1].xyz = vec3(0.0, scale.y, 0.0);
    viewNoRot[2].xyz = vec3(0.0, 0.0, scale.z);

    mvPosition = viewNoRot * vec4(transformed, 1.0);
#else
    mvPosition = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
    #endif
    mvPosition = modelViewMatrix * mvPosition;
#endif

gl_Position = projectionMatrix * mvPosition;
  `;

  ShaderChunk.PROJECT_VERTEX_PATCH_SIGN = true;
}
