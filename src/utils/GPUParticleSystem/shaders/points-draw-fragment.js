export default `
// #include <common>
// #include <packing>
// #include <fog_pars_fragment>
// #include <bsdfs>
// #include <lights_pars_begin>
// #include <logdepthbuf_pars_fragment>
// #include <shadowmap_pars_fragment>
// #include <shadowmask_pars_fragment>

// varying vec4 vColor;

// void main() {
//     vec3 outgoingLight = vColor.xyz;

//     #include <shadowmap_fragment>

//     outgoingLight *= shadowMask;

//     gl_FragColor = vColor;
// }


#define LAMBERT
#define USE_COLOR_ALPHA
#define USE_SHADOWMAP
#define USE_UV

// uniform vec3 diffuse;
// uniform vec3 emissive;
// uniform float opacity;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
// varying vec4 vColor;
#include <uv_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>

uniform sampler2D tDiffuse;
varying vec4 vSpawn;
uniform sampler2D map;
// uniform float aspectRatio; // 纹理宽高比width / height
// varying vec3 vNormal;


void main() {
    if( vSpawn.x == 0.0 || vSpawn.z == 0.0 ) discard; //生命周期

    // Draw circles
    // float distanceFromCenter = distance(gl_PointCoord.xy, vec2(0.5, 0.5));
    // if (distanceFromCenter > 0.5) discard;
    // float alpha = clamp(1.0 - distanceFromCenter * 2.0, 0.0, 1.0); //园边过度效果

	vec2 uv = gl_PointCoord;
	// vec2 uv = vUv;

	// 裁剪 UV 坐标并重新映射
	// if (aspectRatio < 1.0) {
	// 	// 纵向长方形（高度不变，宽度压缩）
	// 	if (uv.x < 0.5 - 0.5 * aspectRatio || uv.x > 0.5 + 0.5 * aspectRatio) {
	// 		discard;
	// 	}
	// 	// 重新映射 UV 的 X 坐标到 [0.0, 1.0]
	// 	uv.x = (uv.x - (0.5 - 0.5 * aspectRatio)) / aspectRatio;
	// } else {
	// 	// 横向长方形（宽度不变，高度压缩）
	// 	if (uv.y < 0.5 - 0.5 / aspectRatio || uv.y > 0.5 + 0.5 / aspectRatio) {
	// 		discard;
	// 	}
	// 	// 重新映射 UV 的 Y 坐标到 [0.0, 1.0]
	// 	uv.y = (uv.y - (0.5 - 0.5 / aspectRatio)) * aspectRatio;
	// }

	// 计算旋转角度
    // float rotationAngle =  0.8; // 旋转角度可以根据时间或其他因素动态变化
	// 创建旋转矩阵
    // mat2 rotationMatrix = mat2(cos(rotationAngle), -sin(rotationAngle),
                            //    sin(rotationAngle), cos(rotationAngle));

    // 将纹理坐标绕中心旋转
    // vec2 rotatedUv = rotationMatrix * (uv - 0.5) + 0.5;  // 将 UV 坐标绕 (0.5, 0.5) 旋转




    vec3 diffuse = vec3( vColor.xyz );
    // float opacity = clamp(1.0 - distanceFromCenter * 2.0, 0.0, 1.0);
    float opacity = 1.0;
    vec3 emissive = vec3( 0.0 );//自发光颜色


	#include <clipping_planes_fragment>

	vec4 diffuseColor = vec4( diffuse, opacity );

	vec4 sampledDiffuseColor = texture2D( map, uv );
	    // 从纹理中取样
    // vec4 sampledDiffuseColor = texture2D(map, rotatedUv);
	// sampledDiffuseColor.a = 0.06;
	// sampledDiffuseColor.a = 0.1;
	// vec4 sampledDiffuseColor = vec4(uv, 1.0, 1.0); 
	diffuseColor =sampledDiffuseColor;
	


	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;

	#include <logdepthbuf_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>

	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>

	// accumulation
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>

	// modulation
	#include <aomap_fragment>

	// vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	vec3 outgoingLight = diffuseColor.rgb;

	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>

	gl_FragColor.a = 0.55;
}


`;
