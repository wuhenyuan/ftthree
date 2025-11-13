#ifdef USE_INSTANCING_INDIRECT
  instanceMatrix = getInstancedMatrix();
  mat3 instanceMatrix3 = mat3(instanceMatrix);
  mat3 normalMatrix3 = transpose(inverse(instanceMatrix3));

  transformed = (instanceMatrix * vec4(transformed, 1.0)).xyz;

  #ifdef USE_TANGENT
    objectTangent = normalize(instanceMatrix3 * objectTangent);
  #endif

  #ifdef USE_MORPHNORMALS
    // morph normals are baked into transformedNormal, so only recompute final normal below
  #endif

  transformedNormal = normalize(normalMatrix3 * transformedNormal);
  objectNormal = normalize(normalMatrix3 * objectNormal);

  #ifdef USE_INSTANCING_COLOR_INDIRECT
    vColor *= getColorTexture();
  #endif
#endif
