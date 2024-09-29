import { ShaderChunk, MeshStandardMaterial, Color, Vector4 } from 'three';

if (!ShaderChunk.MESH_GLOSS_SIGN) {
  ShaderChunk.lights_physical_pars_fragment += `
void RE_Direct_Gloss( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
    vec3 gNormal = normalize(geometryNormal);
    vec3 lDirection = normalize(directLight.direction);
    vec3 gViewDir = normalize(geometryViewDir);
    float ndl=saturate( dot( gNormal, lDirection ) );
    vec3 irradiance = ndl * directLight.color;
    reflectedLight.directDiffuse+=irradiance;
    vec3 angleW=normalize(gViewDir+lDirection);  // halfDir
    float specComp=max(0.,dot(gNormal,angleW));  // dotNH
    float glossiness = material.glossiness;
    specComp=pow(specComp,max(1.,glossiness));
    reflectedLight.directSpecular += specComp * directLight.specular * irradiance;


    // vec3 gNormal = normalize(geometryNormal);
    // vec3 lDirection = normalize(directLight.direction);
    // vec3 gViewDir = normalize(geometryViewDir);
    
    // float ndl = saturate(dot(gNormal, lDirection));
    // vec3 irradiance = ndl * directLight.color;
    // reflectedLight.directDiffuse += irradiance;

    // // 计算半向量
    // vec3 halfDir = normalize(gViewDir + lDirection);
    
    // // 使用 GGX 或者 Blinn-Phong 来平滑高光部分
    // float dotNH = saturate(dot(gNormal, halfDir));
    // float dotVH = saturate(dot(gViewDir, halfDir));

    // float glossiness = material.glossiness;
    
    // vec3 F = F_Schlick(directLight.specular, 1.0, dotVH);  // Fresnel
    // float G = 0.25;  // 几何遮蔽
    // // float D = D_BlinnPhong( glossiness dotNH);  // 微观法线分布
    // float D = RECIPROCAL_PI * ( glossiness * 0.5 + 1.0 ) * pow( dotNH, glossiness );  // 微观法线分布
    
    // vec3 specular = F * (G * D);
    // reflectedLight.directSpecular += specular * directLight.specular * irradiance;
}
\n#define RE_Direct2\t\t\tRE_Direct_Gloss
`;

  ShaderChunk.lights_gloss_fragment = `\nmaterial.glossiness=glossColor.a;\nmaterial.glossColor=vec3(glossColor);`;

  ShaderChunk.lights_physical_pars_fragment = ShaderChunk.lights_physical_pars_fragment.replace(
    `float specularF90;`,
    `float specularF90;\n\tfloat glossiness;\n\tvec3 glossColor;\n\t`
  );

  // 间接高光 ==> 辐照度
  // THREE.ShaderChunk.lights_physical_pars_fragment = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  //     `#define RE_IndirectSpecular		RE_IndirectSpecular_Physical`,
  //     // `float specularF90;\n\n\t#ifdef USE_GLOSS\n\t\tfloat glossiness;\n\t\tvec3 glossColor;\n\t#endif\n\t`
  //     ``
  // )

  ShaderChunk.lights_fragment_begin = ShaderChunk.lights_fragment_begin.replaceAll(
    `RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight )`,
    `
        #ifdef USE_GLOSS
            RE_Direct2( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight )
        #else
            RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight )
        #endif
        `
  );

  ShaderChunk.common = ShaderChunk.common.replace(
    `struct IncidentLight {\n\tvec3 color;\n\tvec3 direction;`,
    `struct IncidentLight {\n\tvec3 color;\n\tvec3 direction;\n\tvec3 specular;`
  );

  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    `struct DirectionalLight {\n\t\tvec3 direction;\n\t\tvec3 color;`,
    `struct DirectionalLight {\n\t\tvec3 direction;\n\t\tvec3 color;\n\t\tvec3 specular;`
  );
  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    `struct PointLight {\n\t\tvec3 position;\n\t\tvec3 color;`,
    `struct PointLight {\n\t\tvec3 position;\n\t\tvec3 color;\n\t\tvec3 specular;`
  );
  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    `struct SpotLight {\n\t\tvec3 position;\n\t\tvec3 direction;\n\t\tvec3 color;`,
    `struct SpotLight {\n\t\tvec3 position;\n\t\tvec3 direction;\n\t\tvec3 color;\n\t\tvec3 specular;`
  );
  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    `void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {`,
    `void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {\n\t\tlight.specular = directionalLight.specular;`
  );
  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    `light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );`,
    `float attenuation = getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n\t\tlight.color *= attenuation;\n\t\tlight.specular = pointLight.specular;\n\t\tlight.specular *= attenuation;`
  );
  ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace(
    `light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );`,
    `float attenuation = getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );\n\t\t\tlight.color *= attenuation;\n\t\t\tlight.specular = spotLight.specular * spotAttenuation;\n\t\t\tlight.specular *= attenuation;`
  );

  ShaderChunk.lights_fragment_end = ShaderChunk.lights_fragment_end.replace(
    `RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );`,
    // `#ifdef USE_GLOSS\n\t\treflectedLight.indirectSpecular += radiance;\n\t\treflectedLight.indirectDiffuse += iblIrradiance * RECIPROCAL_PI;\n\t#else\n\t\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t#endif`
    // `#ifdef USE_GLOSS\n\t\treflectedLight.indirectSpecular += radiance;\n\t\treflectedLight.indirectDiffuse += iblIrradiance * RECIPROCAL_PI;\n\t#else\n\t\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t#endif`
    // `#ifdef USE_GLOSS\n\t\treflectedLight.indirectSpecular += radiance * RECIPROCAL_PI;\n\t\treflectedLight.indirectDiffuse += (irradiance + iblIrradiance) * RECIPROCAL_PI;\n\t#else\n\t\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t#endif`
    // `#ifdef USE_GLOSS\n\t\treflectedLight.indirectSpecular += radiance * RECIPROCAL_PI;\n\t\treflectedLight.indirectDiffuse += (irradiance * RECIPROCAL_PI2 + iblIrradiance * RECIPROCAL_PI);\n\t#else\n\t\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t#endif`
    // `#ifdef USE_GLOSS\n\t\treflectedLight.indirectSpecular += radiance * RECIPROCAL_PI;\n\t\treflectedLight.indirectDiffuse += iblIrradiance * RECIPROCAL_PI2;\n\t#else\n\t\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t#endif`
    `#ifdef USE_GLOSS\n\t\treflectedLight.indirectSpecular += radiance * RECIPROCAL_PI2;\n\t\treflectedLight.indirectDiffuse += material.diffuseColor * iblIrradiance * RECIPROCAL_PI;\n\t#else\n\t\tRE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t#endif`
  );

  ShaderChunk.envmap_physical_pars_fragment = ShaderChunk.envmap_physical_pars_fragment.replace(
    `vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );`,
    `float scale = 1.0;\n\t\t\t#ifdef USE_GLOSS\n\t\t\t\tscale = 5.43;\n\t\t\t#endif\n\t\t\tvec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness / scale);`
  );

  ShaderChunk.MESH_GLOSS_SIGN = true;
}

/**
 * 光泽材质
 */
export default class MeshGlossMaterial extends MeshStandardMaterial {
  constructor(parameters) {
    super();
    this.isMeshGlossMaterial = true;
    /**
     * 定义材质中光线的颜色
     */
    this.glossColor = new Color(0.25614, 0.25614, 0.25614);  // 8a8a8a
    /**
     * 定义材质中高光的锐利程度。
     * 值越大越锐利，给结果带来更有光泽的感觉。
     * 相反，越小的值模糊给结果更粗糙的感觉。
     *
     */
    this.glossPower = 30;

    this.setValues(parameters);

    // this.metalness = 0.25;

    this.defines.USE_GLOSS = ``;

    this._gloss = new Vector4();
  }

  onBeforeCompile(shader, ...args) {
    super.onBeforeCompile(shader, ...args);
    shader.fragmentShader = shader.fragmentShader.replace(
      `#include <lights_physical_fragment>`,
      `#include <lights_physical_fragment>\n\t#include <lights_gloss_fragment>`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      `vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular`,
      // `vec3 totalSpecular = material.glossColor * (reflectedLight.directSpecular * RECIPROCAL_PI + reflectedLight.indirectSpecular)`
      `vec3 totalSpecular = material.glossColor * (reflectedLight.directSpecular) + (reflectedLight.indirectSpecular)`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      `vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse`,
      // `vec3 totalDiffuse =  material.diffuseColor * (reflectedLight.directDiffuse * RECIPROCAL_PI + reflectedLight.indirectDiffuse)`
      `vec3 totalDiffuse =  material.diffuseColor * (reflectedLight.directDiffuse * RECIPROCAL_PI) + reflectedLight.indirectDiffuse`
      // `vec3 totalDiffuse =  material.diffuseColor`
      // `vec3 totalDiffuse = iblIrradiance * RECIPROCAL_PI2`
      // `vec3 totalDiffuse = (RECIPROCAL_PI * material.diffuseColor * reflectedLight.directDiffuse) + reflectedLight.indirectDiffuse`
    );

    const scope = this;
    shader.uniforms.glossColor = {
      get value() {
        return scope._gloss.set(
          scope.glossColor.r,
          scope.glossColor.g,
          scope.glossColor.b,
          scope.glossPower
        );
      }
    };
  }
}
