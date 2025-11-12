#ifdef USE_INSTANCING_INDIRECT
  instanceMatrix = getInstancedMatrix();
  transformed = (instanceMatrix * vec4(transformed, 1.0)).xyz;

  #ifdef USE_INSTANCING_COLOR_INDIRECT
    vColor *= getColorTexture();
  #endif
#endif
