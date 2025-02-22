"#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
uniform float snowCoverStrength;
uniform float snowCoverMeshBounding;
uniform sampler2D snowCoverNoiseSampler;
uniform sampler2D snowCoverBumpSampler;

#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>



          #ifdef SNOWCOVER
            varying vec3 vCoverWorldPosition;
            varying vec3 vCoverNormal;

            // uniform sampler2D snowCoverNoiseSampler;
            // uniform sampler2D snowCoverBumpSampler;

            // uniform float snowCoverStrength;
            // uniform float snowCoverMeshBounding;

            // 雪的噪声计算
            float computeNoise_SnowCover(vec2 noiseUV) {
                vec4 noiseColor = texture(snowCoverNoiseSampler, noiseUV);
                return (0.625 * noiseColor.g + 0.25 * noiseColor.b + 0.125 * noiseColor.a) * noiseColor.r;
            }


            mat3 cotangent_frame(vec3 normal, vec3 p, vec2 uv, vec2 texelSize) {
                // 计算UV空间的局部切线和副切线
                vec3 dp1 = dFdx(p); 
                vec3 dp2 = dFdy(p);
                
                // 通过纹理坐标计算出切线和副切线
                vec2 duv1 = dFdx(uv); 
                vec2 duv2 = dFdy(uv);
                
                // 计算局部切线和副切线
                float r = 1.0 / (duv1.x * duv2.y - duv1.y * duv2.x);
                vec3 tangent = r * (dp1 * duv2.y - dp2 * duv1.y);
                vec3 binormal = r * (-dp1 * duv2.x + dp2 * duv1.x);
                
                // 创建切线空间的变换矩阵TBN
                mat3 tbn = mat3(tangent, binormal, normal);
                
                return tbn;
            }


            vec3 perturbNormal(mat3 TBN, vec3 normal, vec2 offset) {
                vec3 perturb = texture(snowCoverBumpSampler, offset).xyz;
                return normalize(TBN * perturb); // 使用 TBN（切线-法线-副法线矩阵）进行扰动
            }

            vec3 blendColors(vec3 baseColor, vec3 overlayColor, float blendFactor) {
                return mix(baseColor, overlayColor, blendFactor);
            }
          #endif
        

#define CUSTOM_DEFINITIONS
void main() {

	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>



          #ifdef SNOWCOVER
            vec2 noiseUV_SnowCover = mod(vCoverWorldPosition.zx, 60.0) / 60.0 ;
            // vec2 noiseUV_SnowCover = fract(vCoverWorldPosition.xz / 50.0);
            vec2 adjustedNoiseUV = noiseUV_SnowCover; // 微调 UV，避免边界采样
            float noise_SnowCover = computeNoise_SnowCover(adjustedNoiseUV);

            // 雪的强度计算
            float snowCoverStrength = snowCoverStrength;

            // 根据强度调整雪的覆盖效果
            if (snowCoverStrength == 0.0) {
                snowCoverStrength = 0.0;
            } else if (snowCoverStrength < 0.9) {
                snowCoverStrength = 0.3 + snowCoverStrength / 0.9 * (0.75 - 0.3);
            } else {
                snowCoverStrength = 0.75 + (snowCoverStrength - 0.9) / (1.0 - 0.9) * (1.0 - 0.75);
            }

            float snowCoverTotalStrength_SnowCover = vCoverNormal.y * snowCoverStrength * 3.0 + noise_SnowCover;
            float snowCoverStrength_SnowCover = smoothstep(1.9999, 2.01, snowCoverTotalStrength_SnowCover);

            // vec2 vBumpUV_SnowCover = vCoverWorldPosition.xz / 100.0;

            // 更新颜色和透明度
            float snowCoverStrength2_SnowCover = smoothstep(2.0, 2.05, snowCoverTotalStrength_SnowCover);
            
            vec3 snowColor_SnowCover = mix(vec3(0.5), vec3(1.0), pow(snowCoverStrength2_SnowCover, 0.99));
            // gl_FragColor.rgb  = mix(gl_FragColor.rgb , snowColor_SnowCover, snowCoverStrength_SnowCover);

            gl_FragColor.a = 0.5;
            // 更新反射率
            // vReflectivityColor.rg = mix(vReflectivityColor.rg, vec2(0.0, 0.8), snowCoverStrength_SnowCover);

            // // 更新法线扰动
            // vec3 normalW_SnowCover = normalize(vCoverNormal);
            // vec2 TBNUV_SnowCover = gl_FrontFacing ? vBumpUV_SnowCover : -vBumpUV_SnowCover;
            // mat3 TBN_SnowCover = cotangent_frame(normalW_SnowCover, vCoverWorldPosition, TBNUV_SnowCover, vec2(1.0, 1.0));


            // vec2 uvOffset;
            // uvOffset=vec2(0.1,0.1);
            // normalW_SnowCover = perturbNormal(TBN_SnowCover, texture(100.0, vBumpUV_SnowCover).xyz, 0.2);
            // normalW_SnowCover = gl_FrontFacing ? normalW_SnowCover : -normalW_SnowCover;

            // normal = mix(vCoverNormal, normalW_SnowCover, snowCoverStrength_SnowCover);
          #endif
        

}
"