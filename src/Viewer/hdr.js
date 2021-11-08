import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import {
  // ShaderChunk,
  PMREMGenerator,
  UnsignedByteType,
  sRGBEncoding,
  CubeTextureLoader
} from 'three';

class EnvironmentHDR {
  constructor(opts) {
    const { renderer } = opts;
    this.pmremGenerator = new PMREMGenerator(renderer);
    // this.pmremGenerator.compileEquirectangularShader();
  }

  /**
   **
   *
   * @description 创建场景环境hdr图
   * @param {pmremGenerator} pmremGenerator
   * @param {string} path - hdr路径
   * @param {scene} scene - 场景
   * @returns scene.environment
   */
  getEquirectangularMapTexture(pmremGenerator, path, scene) {
    pmremGenerator.compileEquirectangularShader();
    console.log('111111', pmremGenerator);
    // ShaderChunk.envmap_fragment = ShaderChunk.envmap_fragment.replace(
    //   `#ifdef USE_ENVMAP
    //    #ifdef ENV_WORLDPOS
    //    vec3 cameraToFrag;
    //    if ( isOrthographic ) {
    //     cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
    //   } else {
    //     cameraToFrag = normalize( vWorldPosition - cameraPosition.xzy );
    //   }
    //   vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
    //   #ifdef ENVMAP_MODE_REFLECTION
    //   vec3 reflectVec = reflect( cameraToFrag, worldNormal );
    //   #else
    //   vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
    //   #endif
    //   #else
    //   vec3 reflectVec = vReflect;
    //   #endif
    //   #ifdef ENVMAP_TYPE_CUBE
    //   vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.zy ) );
    //   #elif defined( ENVMAP_TYPE_CUBE_UV )
    //   vec4 envColor = textureCubeUV( envMap, reflectVec, 0.0 );
    //   #else
    //   vec4 envColor = vec4( 0.0 );
    //   #endif
    //   #ifndef ENVMAP_TYPE_CUBE_UV
    //   envColor = envMapTexelToLinear( envColor );
    //   #endif
    //   #ifdef ENVMAP_BLENDING_MULTIPLY
    //   outgoingLight = mix( outgoingLight, outgoingLight * envColor.xzy, specularStrength * reflectivity );
    //   #elif defined( ENVMAP_BLENDING_MIX )
    //   outgoingLight = mix( outgoingLight, envColor.xzy, specularStrength * reflectivity );
    //   #elif defined( ENVMAP_BLENDING_ADD )
    //   outgoingLight += envColor.xzy * specularStrength * reflectivity;
    //   #endif
    //   #endif`
    // );
    // ShaderChunk.envmap_vertex = ShaderChunk.envmap_vertex.replace(
    //   `#ifdef USE_ENVMAP
    //    #ifdef ENV_WORLDPOS
    //    vWorldPosition = worldPosition.xzy;
    //    #else
    //    vec3 cameraToVertex;
    //    if ( isOrthographic ) {
    //      cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
    //     } else {
    //       cameraToVertex = normalize( worldPosition.xzy - cameraPosition );
    //     }
    //     vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
    //     #ifdef ENVMAP_MODE_REFLECTION
    //     vReflect = reflect( cameraToVertex, worldNormal );
    //     #else
    //     vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
    //     #endif
    //     #endif
    //     #endif`
    // );
    // no envmap
    const threescene = scene;
    if (!path) return Promise.resolve({ envMap: null });
    return new Promise((resolve, reject) => {
      new RGBELoader().setDataType(UnsignedByteType).load(
        path,
        rgbmMap => {
          const texture = rgbmMap;
          // texture.flipY = false;
          const envMap = pmremGenerator.fromEquirectangular(texture).texture;

          resolve({ envMap });
          pmremGenerator.dispose();
          threescene.environment = envMap;
          threescene.background = envMap;
        },
        undefined,
        reject
      );
    });
  }

  /**
   **
   *
   * @description 创建场景盒子环境hdr图
   * @param {pmremGenerator} pmremGenerator
   * @param {string} paths - hdr路径
   * @param {scene} scene - 场景
   * @returns scene.environment
   */
  getCubeMapTexture(pmremGenerator, paths, scene) {
    // no envmap
    const threescene = scene;
    pmremGenerator.compileCubemapShader();
    if (!paths) return Promise.resolve({ envMap: null });
    return new Promise((resolve, reject) => {
      new CubeTextureLoader().load(
        paths,
        rgbmCubeMap => {
          const texture = rgbmCubeMap;
          // texture.rotation.X = Math.PI / 2;
          //  texture.flipY = false;
          texture.encoding = sRGBEncoding;
          const rgbmCubeRenderMap = pmremGenerator.fromCubemap(texture).texture;
          resolve({ rgbmCubeRenderMap });
          pmremGenerator.dispose();
          threescene.environment = rgbmCubeRenderMap;
          threescene.background = rgbmCubeRenderMap;
        },
        undefined,
        reject
      );
    });
  }
}

export default EnvironmentHDR;
