import * as THREE from 'three';

export interface WindBendingOptions {
  weight?: number;
  intensity?: number;
}

const WIND_MARKER = 'VEGETATION_WIND_PATCHED';

export function applyWindBending(material: THREE.Material, options: WindBendingOptions = {}): void {
  const weight = options.weight ?? 0;
  if (weight <= 0) {
    return;
  }

  if ((material as any).userData?.__windPatched) {
    const uniforms = (material as any).userData?.customUniforms;
    if (uniforms?.windParams) {
      uniforms.windParams.value.setX(options.intensity ?? 1.0);
      uniforms.windParams.value.setY(weight);
    }
    return;
  }

  const userData = (material as any).userData ?? ((material as any).userData = {});
  const uniforms = (userData.customUniforms = userData.customUniforms ?? {});

  uniforms.time ??= { value: 0 };
  uniforms.windParams = { value: new THREE.Vector2(options.intensity ?? 1.0, weight) };

  const prevOnBeforeCompile = material.onBeforeCompile;

  material.onBeforeCompile = (shader: THREE.Shader) => {
    prevOnBeforeCompile?.call(material, shader);
    shader.uniforms = { ...shader.uniforms, ...uniforms };

    if (!shader.vertexShader.includes(WIND_MARKER)) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>
#define ${WIND_MARKER}
uniform float time;
uniform vec2 windParams;
`
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
if (windParams.y > 0.0) {
  vec4 windWorld = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    #ifdef USE_INSTANCING_INDIRECT
      windWorld = modelMatrix * (instanceMatrix * vec4(position, 1.0));
    #else
      windWorld = modelMatrix * (instanceMatrix * vec4(position, 1.0));
    #endif
  #else
    windWorld = modelMatrix * vec4(position, 1.0);
  #endif
  float heightFactor = clamp((transformed.y + 4.0) * 0.1, 0.0, 1.0);
  float swayPhase = dot(windWorld.xz, vec2(0.05, 0.04)) + time * 0.7;
  float gustPhase = dot(windWorld.xz, vec2(-0.03, 0.06)) + time * 1.3;
  float randomPhase = fract(sin(dot(windWorld.xz, vec2(12.9898, 78.233))) * 43758.5453);
  float shake = sin(time * 5.0 + randomPhase * 6.28318) * 0.1;
  float sway = (sin(swayPhase) * 0.6 + sin(gustPhase) * 0.4 + shake) * windParams.x * windParams.y * heightFactor;
  transformed.x += sway;
  transformed.z += sway * 0.4;
}
`
      );

      shader.vertexShader = shader.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
if (windParams.y > 0.0) {
  objectNormal.x += 0.1 * windParams.x * windParams.y;
  objectNormal = normalize(objectNormal);
}
`
      );
    }
  };

  userData.__windPatched = true;
}

