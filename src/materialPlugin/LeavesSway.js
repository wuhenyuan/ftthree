/* eslint-disable import/no-cycle */
/**
 * 模拟植被叶子随风摇摆插件
 */
// import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
import { TextureLoader } from 'three';
import MaterialPluginBase from './MaterialPluginBase';
import snowCoverNoise from '../assets/texture/windNoise.png';

export default class LeavesSway extends MaterialPluginBase {
  static type = 'LeavesSway';

  constructor(app, material) {
    super(app, material, 'LeavesSwayPlugin', 500, { LEAVESSWAY: true });
    this.isEnabled = true;
    this.app = app;
    this.uBaseSwayStrength_LeavesSway = 0.05; // 基础摆动强度
    this.uNoiseInfluence_LeavesSway = 0.5; // 噪声影响强度
    this.uHeightFactor_LeavesSway = 10.0; // 高度影响
    this.uHeightNoiseScale_LeavesSway = 4.0; // 高度噪声影响suo
    this.uWindInfluence_LeavesSway = 0.5; // 风力影响

    // const tagLoader = new TGALoader();

    // this.noiseSampler = tagLoader.load(
    //   `${this.app.publicPath}version-test/assets/scene/weather/snowCoverNoise.tga`
    // );

    const textureLoader = new TextureLoader();
    this.noiseSampler = textureLoader.load(snowCoverNoise);
  }

  get isEnabled() {
    return this._isEnabled;
  }

  set isEnabled(enabled) {
    if (this._isEnabled === enabled) {
      return;
    }
    this._isEnabled = enabled;
    this._enable(this._isEnabled);
  }

  _isEnabled = false;

  prepareDefines(defines) {
    defines.LEAVESSWAY = this.isEnabled;
  }

  getClassName() {
    return 'LeavesSway';
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: 'uWindSpeed_LeavesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.weather.globalWindSpeed;
          },
          type: 'float'
        },
        {
          name: 'uNoiseTexture_LeavesSway',
          size: 455,
          value: () => {
            return this.noiseSampler;
          }
        },
        {
          name: 'uTime_LeavesSway',
          size: 1,
          value: () => {
            return this.app.clock.getElapsedTime();
          },
          type: 'float'
        },
        {
          name: 'uWindDirection_LeavesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.weather.globalWindDirection;
          },
          type: 'float'
        },
        {
          name: 'uBaseSwayStrength_LeavesSway', // 基础摆动强度
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uBaseSwayStrength_LeavesSway;
          },
          type: 'float'
        },
        {
          name: 'uNoiseInfluence_LeavesSway', // 噪声影响强度
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uNoiseInfluence_LeavesSway;
          },
          type: 'float'
        },
        {
          name: 'uHeightFactor_LeavesSway', // 高度影响
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uHeightFactor_LeavesSway;
          },
          type: 'float'
        },
        {
          name: 'uHeightNoiseScale_LeavesSway', // 噪声影响强度
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uHeightNoiseScale_LeavesSway;
          },
          type: 'float'
        },
        {
          name: 'uWindInfluence_LeavesSway', // 噪声影响强度
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uWindInfluence_LeavesSway;
          },
          type: 'float'
        }
      ],
      vertex: true
    };
  }

  // eslint-disable-next-line consistent-return
  getCustomCode(type) {
    if (type === 'vertex') {
      return {
        CUSTOM_DEFINITIONS: `
          #ifdef LEAVESSWAY
                // uniform float uTime_LeavesSway;
                // uniform sampler2D uNoiseTexture_LeavesSway;
                // uniform float uWindSpeed_LeavesSway;
          #endif
        `,
        CUSETOM_VERTEX_BEGIN_VERTEX: `
          #ifdef LEAVESSWAY
             // 计算世界空间UV坐标
              // vec2 worldUv_LeavesSway = position.xz * 0.01;
              
              // // 采样噪声纹理
              // vec4 noiseColor_LeavesSway = texture2D(uNoiseTexture_LeavesSway, worldUv_LeavesSway);
              
              // // 基于噪声和时间的风吹效果
              // float timer_LeavesSway = uTime_LeavesSway * noiseColor_LeavesSway.r * 7.5;
              
              // // 使用风速控制摆动幅度
              // float windFactor_LeavesSway = uWindSpeed_LeavesSway / 50.0; // 归一化风速到0-1范围
              // float sway_LeavesSway = sin(timer_LeavesSway) * 0.05 * windFactor_LeavesSway; // 左右摇摆
              // float flutter_LeavesSway = cos(timer_LeavesSway * 0.75) * 0.05 * windFactor_LeavesSway; // 上下摆动
              
              // // 应用风吹效果
              // transformed.y += flutter_LeavesSway;
              // transformed.x += sway_LeavesSway;
              
              // // 根据高度增加摆动幅度
              // float heightFactor_LeavesSway = position.y * 0.01;
              // transformed.x += sway_LeavesSway * heightFactor_LeavesSway * 10.0;
              // transformed.z += sway_LeavesSway * heightFactor_LeavesSway * 0.5;

               // v2 
               // 计算世界空间UV坐标
                vec2 worldUv_LeavesSway = position.xz * 0.01;
                
                // 采样噪声纹理
                vec4 noiseColor_LeavesSway = texture2D(uNoiseTexture_LeavesSway, worldUv_LeavesSway);
                float vNoiseValue_LeavesSway = noiseColor_LeavesSway.r;
                
                // 基于噪声和时间的风吹效果
                float timer_LeavesSway = uTime_LeavesSway * vNoiseValue_LeavesSway * 8.0;
                
                // 使用风速控制摆动幅度
                float windFactor_LeavesSway = uWindSpeed_LeavesSway / 50.0;
                
                // 使用噪声来调整摆动幅度和方向
                float noiseInfluence = vNoiseValue_LeavesSway * 2.0 - 1.0;
                
                // 基础摆动
                float baseSway_LeavesSway = sin(timer_LeavesSway) * uBaseSwayStrength_LeavesSway * windFactor_LeavesSway;
                float baseFlutter_LeavesSway = cos(timer_LeavesSway * 0.75) * uBaseSwayStrength_LeavesSway * windFactor_LeavesSway;
                
                // 将噪声影响叠加到基础摆动上
                float sway_LeavesSway = baseSway_LeavesSway + uNoiseInfluence_LeavesSway * uNoiseInfluence_LeavesSway;
                float flutter_LeavesSway = baseFlutter_LeavesSway + uNoiseInfluence_LeavesSway * uNoiseInfluence_LeavesSway;
                
                // 将角度转换为方向向量
                float windAngle = uWindDirection_LeavesSway * 3.14159265359 / 180.0; // 转换为弧度
                vec3 windDir_LeavesSway = vec3(cos(windAngle), 0.0, sin(windAngle));
                float windDot_LeavesSway = dot(normalize(position), windDir_LeavesSway);
                
                // 根据高度增加摆动幅度，并加入噪声影响
                float heightFactor_LeavesSway = position.y * 0.01;
                float heightNoise_LeavesSway = vNoiseValue_LeavesSway * uHeightNoiseScale_LeavesSway + 0.5;
                
                // 计算最终位移，考虑风向
                vec3 displacement_LeavesSway = vec3(0.0);
                displacement_LeavesSway.x = sway_LeavesSway * heightFactor_LeavesSway * uHeightFactor_LeavesSway * heightNoise_LeavesSway * windDir_LeavesSway.x;
                displacement_LeavesSway.z = sway_LeavesSway * heightFactor_LeavesSway * uHeightFactor_LeavesSway * 0.5 * heightNoise_LeavesSway * windDir_LeavesSway.z;
                displacement_LeavesSway.y = flutter_LeavesSway * (1.0 + abs(windDot_LeavesSway) * uWindInfluence_LeavesSway) * 0.3;
                
                // 应用位移
                transformed += displacement_LeavesSway;
          #endif
        `
      };
    }
  }
}
