#ifdef USE_INSTANCING_INDIRECT
  instanceMatrix = getInstancedMatrix();
  mat3 instanceMatrix3 = mat3(instanceMatrix);
  mat3 normalMatrix3 = transpose(inverse(instanceMatrix3));

  transformed = (instanceMatrix * vec4(transformed, 1.0)).xyz;

  #ifdef USE_TANGENT
    objectTangent = normalize(instanceMatrix3 * objectTangent);
  #endif

  objectNormal = normalize(normalMatrix3 * objectNormal);
  transformedNormal = normalize(normalMatrix3 * transformedNormal);

  #ifdef USE_INSTANCING_COLOR_INDIRECT
    vColor *= getColorTexture();
  #endif
#endif
