export default `

#define USE_UV
#define FLAT_SHADED
uniform vec3 diffuse;
uniform float opacity;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;

varying vec3 vPosition;
varying vec3 vVelocity;
varying vec4 vSpawn;
uniform sampler2D map;


#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
// #include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
    if( vSpawn.x == 0.0 ) {
		discard;
	}

	vec4 diffuseColor = vec4( 0.,0.,0., 0.1 );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>



	// #include <map_fragment>
	
	
	vec4 sampledDiffuseColor = texture2D( map, vUv );
	// if (sampledDiffuseColor.a < 0.1) discard; //替代混合
	sampledDiffuseColor.a = 0.05;
	diffuseColor = sampledDiffuseColor;



	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
	// gl_FragColor.a = 0.1;

}



`;
