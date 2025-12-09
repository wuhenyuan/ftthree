import { Matrix3 } from 'three';

const frag = /* glsl */ `
#include <common>
#include <packing>
#include <uv_pars_fragment>
// 自定义 map uniform，不依赖 USE_MAP define
uniform sampler2D map;
uniform mat3 mapTransform;
#include <alphamap_pars_fragment>
// 自定义 alphaTest uniform，不依赖 USE_ALPHATEST define
uniform float alphaTest;
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

varying vec2 vUv;
uniform sampler2D tDepth;
uniform float nearClip;
uniform float farClip;
// 用于标记是否启用 alpha 测试（通过 uniform 控制，避免 shader 重编译）
uniform bool useAlphaTest;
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
	
	// 自定义 map 采样：使用 vUv 而不是 vMapUv，通过 useAlphaTest uniform 控制
	if (useAlphaTest) {
		vec4 sampledDiffuseColor = texture2D( map, vUv );
		diffuseColor *= sampledDiffuseColor;
		// Alpha 测试
		if ( diffuseColor.a < alphaTest ) discard;
	}
	
	#include <alphamap_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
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
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>

// 手动声明 vUv，确保与 fragment shader 匹配
varying vec2 vUv;

#ifdef OUTPUT_NORMAL
varying vec3 vNormalOutput;
varying float vInstanceMatrixDeterminant;
#endif

varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	// 手动赋值 vUv，确保始终有值
	vUv = uv;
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
    vNormalOutput = transformedNormal;
    
    // 计算实例化矩阵的行列式（如果存在）
    #ifdef USE_INSTANCING
        mat3 instMat3 = mat3(instanceMatrix[0].xyz, instanceMatrix[1].xyz, instanceMatrix[2].xyz);
        vInstanceMatrixDeterminant = determinant(instMat3);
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
      value: new Matrix3().identity()
    },
    alphaMap: {
      value: null
    },
    alphaMapTransform: {
      value: new Matrix3().identity()
    },
    alphaTest: {
      value: 0
    },
    // 用于控制是否启用 alpha 测试，避免依赖 defines 导致 shader 重编译
    useAlphaTest: {
      value: false
    },
    displacementMap: {
      value: null
    },
    displacementMapTransform: {
      value: new Matrix3().identity()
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
