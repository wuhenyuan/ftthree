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
            return this.app.clock.getElapsedTime() / 2;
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
              vec2 worldUv_LeavesSway = position.xz * 0.01;
              
              // 采样噪声纹理
              vec4 noiseColor_LeavesSway = texture2D(uNoiseTexture_LeavesSway, worldUv_LeavesSway);
              
              // 基于噪声和时间的风吹效果
              float timer_LeavesSway = uTime_LeavesSway * noiseColor_LeavesSway.r * 7.5;
              
              // 使用风速控制摆动幅度
              float windFactor_LeavesSway = uWindSpeed_LeavesSway / 50.0; // 归一化风速到0-1范围
              float sway_LeavesSway = sin(timer_LeavesSway) * 0.05 * windFactor_LeavesSway; // 左右摇摆
              float flutter_LeavesSway = cos(timer_LeavesSway * 0.75) * 0.05 * windFactor_LeavesSway; // 上下摆动
              
              // 应用风吹效果
              transformed.y += flutter_LeavesSway;
              transformed.x += sway_LeavesSway;
              
              // 根据高度增加摆动幅度
              float heightFactor_LeavesSway = position.y * 0.01;
              transformed.x += sway_LeavesSway * heightFactor_LeavesSway * 10.0;
              transformed.z += sway_LeavesSway * heightFactor_LeavesSway * 0.5;
          #endif
        `
      };
    }
  }
}
