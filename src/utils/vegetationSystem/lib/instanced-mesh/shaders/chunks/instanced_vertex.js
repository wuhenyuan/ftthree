
export default `
#ifdef USE_EZ_INSTANCING_INDIRECT
  #ifdef EZ_INSTANCED_VERTEX_STAGE_NORMALS
    instanceMatrix = getInstancedMatrix();
    mat3 instanceMatrix3 = mat3( instanceMatrix );
    mat3 normalMatrix3 = ezNormalMatrixFromInstance( instanceMatrix3 );

    #ifdef USE_TANGENT
      objectTangent = normalize( instanceMatrix3 * objectTangent );
    #endif

    objectNormal = normalize( normalMatrix3 * objectNormal );

    #ifdef USE_INSTANCING_COLOR_INDIRECT
      vColor *= getColorTexture();
    #endif

    #define EZ_INSTANCING_MATRIX_READY
  #endif

  #ifdef EZ_INSTANCED_VERTEX_STAGE_POSITION
    #ifndef EZ_INSTANCING_MATRIX_READY
      instanceMatrix = getInstancedMatrix();
    #endif
    transformed = ( instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
  #endif
#endif`
