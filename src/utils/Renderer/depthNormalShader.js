import { Matrix3 } from 'three';

const frag = /* glsl */ `
#include <common>
#include <packing>
#include <uv_pars_fragment>
#ifndef MAP_UV
  #define MAP_UV uv
#endif
#ifndef ALPHAMAP_UV
  #define ALPHAMAP_UV uv
#endif
#ifndef LIGHTMAP_UV
  #define LIGHTMAP_UV uv2
#endif
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>



varying vec2 vUv;
uniform sampler2D tDepth;
uniform float nearClip;
uniform float farClip;
// 是否输出法线
#ifdef OUTPUT_NORMAL
varying vec3  vNormalOutput;
varying float vInstanceMatrixDeterminant;
uniform bool uOutputNormal;
layout(location = 1) out highp vec4 outNormal;
#endif
#if DEPTH_PACKING == 3200 || DEPTH_PACKING == 3201
uniform float opacity;
#endif
varying vec2 vHighPrecisionZW;
float getDepth( float fragCoordZ ) {
    // float fragCoordZ = unpackRGBAToDepth(texture2D( depthSampler, coord ));  // 0~1
    float viewZ = perspectiveDepthToViewZ( fragCoordZ, nearClip, farClip ); 
    return viewZToOrthographicDepth( viewZ, nearClip, farClip ); 
}

void main() {
              
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200 || DEPTH_PACKING == 3201
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float w = vHighPrecisionZW[1];
	float safeW = (w >= 0.0 ? 1.0 : -1.0) * max(abs(w), 1e-6);
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / safeW + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = vec4( vec3( getDepth(fragCoordZ), 0.0, 0.0 ), 1.0 );
	#endif
        
    #ifdef OUTPUT_NORMAL
    // 输出法线编码成[0,1]
    vec3 n = normalize(vNormalOutput);

    if (uOutputNormal) {

        float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
        n *= faceDirection;
        
        // 根据实例化矩阵行列式符号翻转法线
        n *= sign(vInstanceMatrixDeterminant);
        
        outNormal = vec4( packNormalToRGB( n ), 1.0 );
    } else {
        outNormal = vec4( 1.0 ); 
    }

    // outNormal = vec4(1.0, 1.0, 1.0, 1.0);
    #endif
}
           `;

const vert = /* glsl */ `
#include <common>
#include <uv_pars_vertex>
#ifdef MAP_UV
  #undef MAP_UV
#endif
#define MAP_UV vec2(0.0)
#ifdef ALPHAMAP_UV
  #undef ALPHAMAP_UV
#endif
#define ALPHAMAP_UV vec2(0.0)
#ifdef LIGHTMAP_UV
  #undef LIGHTMAP_UV
#endif
#define LIGHTMAP_UV vec2(0.0)
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>


#ifdef OUTPUT_NORMAL
varying vec3 vNormalOutput;
varying float vInstanceMatrixDeterminant;
#endif

varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
    #ifdef OUTPUT_NORMAL
    // vNormalOutput = normalMatrix * normal;
    vNormalOutput = transformedNormal;
    
    // 计算实例化矩阵的行列式（如果存在）
    #ifdef USE_INSTANCING
        mat3 instanceMatrix3x3 = mat3(instanceMatrix[0].xyz, instanceMatrix[1].xyz, instanceMatrix[2].xyz);
        vInstanceMatrixDeterminant = determinant(instanceMatrix3x3);
    #else
        vInstanceMatrixDeterminant = 1.0;
    #endif
    #endif
    
}`;

const depthNormalShader = {
  uniforms: {
    diffuse: {
      value: 16777215
    },
    opacity: {
      value: 1
    },
    map: {
      value: null
    },
    mapTransform: {
      value: new Matrix3(...[[1, 0, 0, 0, 1, 0, 0, 0, 1]])
    },
    alphaMap: {
      value: null
    },
    alphaMapTransform: {
      value: new Matrix3(...[1, 0, 0, 0, 1, 0, 0, 0, 1])
    },
    alphaTest: {
      value: 0
    },
    displacementMap: {
      value: null
    },
    displacementMapTransform: {
      value: new Matrix3(...[1, 0, 0, 0, 1, 0, 0, 0, 1])
    },
    displacementScale: {
      value: 1
    },
    displacementBias: {
      value: 0
    },
    disabledHeight: {
      value: true
    },
    fogTop: {
      value: 300
    },
    fogBottom: {
      value: 0
    }
    // nearClip: {
    //   value: null
    // },
    // farClip: {
    //   value: null
    // },
    // tDepth: {
    //   value: null
    // },
    // uOutputNormal: {
    //   value: null
    // }
  },
  fragmentShader: frag,
  vertexShader: vert
};

export default depthNormalShader;
