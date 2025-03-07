import { BaseUtils } from '../utils';
// eslint-disable-next-line import/no-cycle
import Core from './Core';
import ChannelColorStrength from './ChannelColorStrength';
import WaterFlow from './WaterFlow';
import WaterRippling from './WaterRippling';
import Water from './Water';
import Dissolve from './Dissolve';
import SnowCover from './SnowCover';
import RainCover from './rianCover';
import Fog from './Fog';

export default class RegisterMaterialPlugin {
  static Plugins = {};

  static register(material, pluginTypes, app, object) {
    let _pluginTypes = pluginTypes;
    if (!BaseUtils.isArray(pluginTypes)) _pluginTypes = [pluginTypes];

    _pluginTypes.forEach(type => {
      const Constructor = this.Plugins[type];
      // eslint-disable-next-line no-unused-expressions
      Constructor && new Constructor(app, material, object);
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
RegisterMaterialPlugin.addPlugin(Dissolve);
RegisterMaterialPlugin.addPlugin(Fog);
RegisterMaterialPlugin.addPlugin(SnowCover);
RegisterMaterialPlugin.addPlugin(RainCover);
