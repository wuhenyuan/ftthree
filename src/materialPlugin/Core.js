// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from './MaterialPluginBase';

export default class Core extends MaterialPluginBase {
  static type = `Core`;

  constructor(app, material) {
    super(app, material, `CorePlugin`, 0);
    this.isEnabled = true;
  }

  getCustomCode(shaderType) {
    if (shaderType === 'vertex') return null;
    if (shaderType === 'fragment')
      return {
        CUSTOM_MAIN_BEGIN: `
          #if defined( STANDARD )
            vec3 diffuse = diffuse;
            vec3 emissive = emissive;
          #endif
        `
      };

      return null
  }
}
