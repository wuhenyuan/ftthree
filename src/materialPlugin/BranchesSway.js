/* eslint-disable import/no-cycle */
/**
 * 模拟植被叶子随风摇摆插件
 */
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
import MaterialPluginBase from './MaterialPluginBase';

export default class BranchesSway extends MaterialPluginBase {
  static type = 'BranchesSway';

  constructor(app, material) {
    super(app, material, 'BranchesSwayPlugin', 500, { BRANCHESSWAY: true });
    this.isEnabled = true;
    this.app = app;

    const tagLoader = new TGALoader();

    this.noiseSampler = tagLoader.load(
      `${this.app.publicPath}version-test/assets/scene/weather/snowCoverNoise.tga`
    );
    this.windDirection = 360;
    this.uWindSpeed_BranchesSway = 25; // 风速
    this.uBendStrength_BranchesSway = 0.1; // 弯曲强度
    this.uBendSpeed_BranchesSway = 0.5; // 弯曲速度
    this.uHeightInfluence_BranchesSway = 1.0; // 高度影响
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
    defines.BRANCHESSWAY = this.isEnabled;
  }

  getClassName() {
    return 'BranchesSway';
  }

  getUniforms() {
    return {
      ubo: [
        {
          name: 'uWindSpeed_BranchesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.weather.globalWindSpeed;
          },
          type: 'float'
        },
        {
          name: 'uWindDirection_BranchesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.weather.globalWindDirection;
            // return this.windDirection;
          },
          type: 'float'
        },
        {
          name: 'uNoiseTexture_BranchesSway',
          size: 455,
          value: () => {
            return this.noiseSampler;
          }
        },
        {
          name: 'uTime_BranchesSway',
          size: 1,
          value: () => {
            return this.app.clock.getElapsedTime();
          },
          type: 'float'
        },
        {
          name: 'uBendStrength_BranchesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uBendStrength_BranchesSway;
          },
          type: 'float'
        },
        {
          name: 'uBendSpeed_BranchesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uBendSpeed_BranchesSway;
          },
          type: 'float'
        },
        {
          name: 'uHeightInfluence_BranchesSway',
          size: 1,
          value: () => {
            return this.app.sky.weatherGlobalConfig.tree.uHeightInfluence_BranchesSway;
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
          #ifdef BRANCHESSWAY
                // uniform float uTime_BranchesSway;
                // uniform sampler2D uNoiseTexture_BranchesSway;
                // uniform float uWindDirection_BranchesSway;
                // uniform float uWindSpeed_BranchesSway;
          #endif
        `,
        CUSETOM_VERTEX_BEGIN_VERTEX: `
          #ifdef BRANCHESSWAY
           
            // 使用风速控制弯曲幅度
            float windStrength_BranchesSway = uWindSpeed_BranchesSway / 50.0;
            
            // 简单的树干弯曲：基于高度和风向
            float heightFactor_BranchesSway = position.y * 0.01 * uHeightInfluence_BranchesSway; // 高度影响
            float bendAmount_BranchesSway = sin(uTime_BranchesSway * uBendSpeed_BranchesSway) * uBendStrength_BranchesSway * windStrength_BranchesSway; // 基础摆动
            
            // 计算弯曲方向（基于风向）
            float windAngle_BranchesSway = uWindDirection_BranchesSway * 3.1415926 / 180.0; // 转换为弧度
            vec3 windDir_BranchesSway = vec3(cos(windAngle_BranchesSway), 0.0, sin(windAngle_BranchesSway));
            float windDot_BranchesSway = dot(normalize(position), windDir_BranchesSway);
            
            // 应用弯曲
            transformed.x += windDir_BranchesSway.x * bendAmount_BranchesSway * heightFactor_BranchesSway;
            transformed.z += windDir_BranchesSway.z * bendAmount_BranchesSway * heightFactor_BranchesSway;
          #endif
        `
      };
    }
  }
}
