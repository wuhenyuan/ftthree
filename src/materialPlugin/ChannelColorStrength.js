// eslint-disable-next-line import/no-cycle
import MaterialPluginBase from "./MaterialPluginBase";

/**
 * 通道颜色设置
 */
export default class ChannelColorStrength extends MaterialPluginBase {
    static type = 'ChannelColorStrength';

    constructor(app, material) {
        super(app, material, `ChannelColorStrengthPlugin`, 200, {
            CHANNELCOLORSTRENGTH: false
        });

        this.isEnabled = true;

        this.boundGetValuesHandler = this.getValues.bind(this);
    }

    isEnabledForDefines() {
        return super.isEnabled
    }
    
    prepareDefines(defines) {
        defines.CHANNELCOLORSTRENGTH = this.isEnabledForDefines()
    }


    getValues(props) {
        return this[props] !== undefined ? this[props] : 1;
    }

    getUniforms() {
        return {
            ubo: [{
                name: "albedoStrength_CHANNELCOLORSTRENGTH",
                size: 1,
                value: () => {
                    return this.getValues(`albedoStrength_CHANNELCOLORSTRENGTH`);
                }
            }, {
                name: "glowIntensity_CHANNELCOLORSTRENGTH",
                size: 1,
                value: () => {
                    return this.getValues(`glowIntensity_CHANNELCOLORSTRENGTH`);
                }
            }],
            fragment: true
        }
    }

    getCustomCode(shaderType) {
        if (shaderType === "vertex")
            return null;
        if (shaderType === "fragment")
            return {
                CUSTOM_MAIN_BEGIN: `  // 片源主体事件开始之前
          #ifdef CHANNELCOLORSTRENGTH
            diffuse *= albedoStrength_CHANNELCOLORSTRENGTH;
            emissive *= glowIntensity_CHANNELCOLORSTRENGTH;
          #endif
        `,

            }

        return null;
    }
}