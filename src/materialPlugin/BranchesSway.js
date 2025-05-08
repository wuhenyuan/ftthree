/* eslint-disable import/no-cycle */
/**
 * 模拟植被叶子随风摇摆插件
 */
import { TGALoader } from 'three/examples/jsm/loaders/TGALoader';
import { Vector3 } from 'three';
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
    this.windDirection = new Vector3(1.0, 0.0, 0.0);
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
            size: 3,
            value: () => {
                //   return this.app.sky.weatherGlobalConfig.weather.globalWindSpeed;
                return this.windDirection;
            },
            // type: 'float'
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
              // 树干摇摆：简单基于时间和高度
            float windStrength_BranchesSway = uWindSpeed_BranchesSway / 50.0; // 0~1范围
            float swayAmount_BranchesSway = sin(uTime_BranchesSway * 0.5 + position.y * 0.1) * 0.05 * windStrength_BranchesSway; // 更慢更小幅度

            // 根据树干高度增加影响力（越高摇摆越大）
            float heightFactor_BranchesSway = position.y * 0.5;

            transformed.x += uWindDirection_BranchesSway.x * swayAmount_BranchesSway * (1.0 + heightFactor_BranchesSway);
            transformed.z += uWindDirection_BranchesSway.z * swayAmount_BranchesSway * (1.0 + heightFactor_BranchesSway);
          #endif
        `
      };
    }

  }
}
