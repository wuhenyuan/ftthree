export default `  
#ifdef USE_EZ_INSTANCING_INDIRECT
  attribute uint instanceIndex;
  uniform highp sampler2D matricesTexture;
  #if !defined USE_INSTANCING && !defined instanceMatrix
    mat4 instanceMatrix;
  #endif

  mat3 ezInverseMat3( mat3 m ) {
    float a00 = m[ 0 ][ 0 ], a01 = m[ 0 ][ 1 ], a02 = m[ 0 ][ 2 ];
    float a10 = m[ 1 ][ 0 ], a11 = m[ 1 ][ 1 ], a12 = m[ 1 ][ 2 ];
    float a20 = m[ 2 ][ 0 ], a21 = m[ 2 ][ 1 ], a22 = m[ 2 ][ 2 ];

    float b01 = a22 * a11 - a21 * a12;
    float b11 = - a22 * a10 + a20 * a12;
    float b21 = a21 * a10 - a20 * a11;

    float det = a00 * b01 + a01 * b11 + a02 * b21;

    if ( abs( det ) < 1e-5 ) {
      return mat3( 1.0 );
    }

    det = 1.0 / det;

    return mat3(
      b01 * det,
      ( - a22 * a01 + a21 * a02 ) * det,
      ( a12 * a01 - a11 * a02 ) * det,
      b11 * det,
      ( a22 * a00 - a20 * a02 ) * det,
      ( - a12 * a00 + a10 * a02 ) * det,
      b21 * det,
      ( - a21 * a00 + a20 * a01 ) * det,
      ( a11 * a00 - a10 * a01 ) * det
    );
  }

  mat3 ezTransposeMat3( mat3 m ) {
    return mat3(
      m[ 0 ][ 0 ], m[ 1 ][ 0 ], m[ 2 ][ 0 ],
      m[ 0 ][ 1 ], m[ 1 ][ 1 ], m[ 2 ][ 1 ],
      m[ 0 ][ 2 ], m[ 1 ][ 2 ], m[ 2 ][ 2 ]
    );
  }

  mat3 ezNormalMatrixFromInstance( mat3 m ) {
    return ezTransposeMat3( ezInverseMat3( m ) );
  }

  mat4 getInstancedMatrix() {
    int size = textureSize( matricesTexture, 0 ).x;
    if ( size == 0 ) {
      return mat4( 1.0 );
    }

    int j = int( instanceIndex ) * 4;
    int x = j % size;
    int y = j / size;
    vec4 v1 = texelFetch( matricesTexture, ivec2( x, y ), 0 );
    vec4 v2 = texelFetch( matricesTexture, ivec2( x + 1, y ), 0 );
    vec4 v3 = texelFetch( matricesTexture, ivec2( x + 2, y ), 0 );
    vec4 v4 = texelFetch( matricesTexture, ivec2( x + 3, y ), 0 );
    return mat4( v1, v2, v3, v4 );
  }
#endif`
