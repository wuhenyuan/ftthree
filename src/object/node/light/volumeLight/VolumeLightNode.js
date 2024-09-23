import { ShaderChunk, Color } from 'three';
import BaseNode from '../../BaseNode';
import Box3Mixin from '../../../box/Box3Mixin';

if (!ShaderChunk.VOLUME_LIGHT_SIGN) {
  ShaderChunk.lights_pars_begin += `
    #if defined VOLUME_LIGHT
        struct VLight {
        vec3 position;
        vec3 color;
        float distance;
        float decay;
      };
      uniform vec4 resolutionData;
      uniform sampler2D resolutionTexture;
      uniform sampler2D volumeLightTexture;
      uniform float pixelRatio;
      uniform float lightCount;
      uniform float screenSubdivide;
      uniform int passageCount;
      void getVolumeLightInfo( const in VLight vLight, const in vec3 geometryPosition, out IncidentLight light ) {
        vec3 lVector = vLight.position - geometryPosition;
  
        light.direction = normalize( lVector );
    
        float lightDistance = length( lVector );
    
        light.color = vLight.color;
        light.color *= getDistanceAttenuation( lightDistance, vLight.distance, vLight.decay );
        light.visible = ( light.color != vec3( 0.0 ) );
      }
       
    #endif
    `;

  ShaderChunk.lights_fragment_end += `
    #if defined VOLUME_LIGHT
  
      vec2 lUv = floor(gl_FragCoord.xy / pixelRatio / resolutionData.xy * screenSubdivide) / screenSubdivide + resolutionData.zw;
      //vec2 lUv = (gl_FragCoord.xy + 0.5) / pixelRatio / resolutionData.xy;
      vec4 chunk = texture2D(resolutionTexture, lUv);
        for (int i=0; i < 4; i++) {
          float chunkVal = chunk.x;
          chunk.xyzw = chunk.yzwx;
          if(chunkVal == 0.){ continue; }
          float chunkDiv = 8388608.;  
          for (int j=0; j < passageCount; j++) {
              if (chunkVal < chunkDiv) {  chunkDiv *= 0.5; continue; }
              chunkVal -= chunkDiv;
              chunkDiv *= 0.5;
              VLight vLight;
              float uvx = (float(passageCount * i + j) + 0.5) / lightCount;
              vec4 lightData = texture2D(volumeLightTexture, vec2( uvx, 0.));
              vec4 lightColor = texture2D(volumeLightTexture, vec2( uvx, 1.));
              vLight.position = lightData.xyz;
              vLight.distance = lightData.w;
              vLight.color = lightColor.rgb;
              vLight.decay = lightColor.a;
              getVolumeLightInfo( vLight, geometryPosition, directLight );
              RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
          }
      
      }
      
    #endif
    `;

  ShaderChunk.VOLUME_LIGHT_SIGN = true;
}

// 体积光类
export default class VolumeLightNode extends BaseNode {
  static type = 'VolumeLight';

  constructor(
    color = Math.random() * 0xffffff,
    intensity = Math.random() * 50,
    distance = 50,
    decay = 2
  ) {
    super();

    this.isLightNode = true;
    this.isVolumeLightNode = true;

    this.type = 'VolumeLight';

    this.color = new Color(color);
    this.intensity = intensity;
    this.distance = distance;

    this.decay = decay;

    this.boxLocal = new Box3Mixin();
    const boxSize = 1;
    this.boxLocal.min.set(-boxSize, -boxSize, -boxSize);
    this.boxLocal.max.set(boxSize, boxSize, boxSize);
  }

  copy(source, recursive) {
    super.copy(source, recursive);

    this.distance = source.distance;
    this.decay = source.decay;
    this.intensity = source.intensity;
    this.color.copy(source.color);

    return this;
  }
}
