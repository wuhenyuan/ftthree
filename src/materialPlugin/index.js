import { BaseUtils } from '../utils';
import Core from './Core';
import ChannelColorStrength from './ChannelColorStrength';
import WaterFlow from './WaterFlow';
import WaterRippling from './WaterRippling';
import Water from './Water';

export default class RegisterMaterialPlugin {
  static Plugins = {};

  static register(material, pluginTypes, app) {
    let _pluginTypes = pluginTypes;
    if (!BaseUtils.isArray(pluginTypes)) _pluginTypes = [pluginTypes];

    _pluginTypes.forEach(type => {
      const Constructor = this.Plugins[type];
      Constructor && new Constructor(app, material);
    });
  }

  static addPlugin(Plugin) {
    this.Plugins[Plugin.type] = Plugin;
  }
}


RegisterMaterialPlugin.addPlugin(Core);
RegisterMaterialPlugin.addPlugin(ChannelColorStrength);
RegisterMaterialPlugin.addPlugin(WaterFlow);
RegisterMaterialPlugin.addPlugin(WaterRippling);
RegisterMaterialPlugin.addPlugin(Water);