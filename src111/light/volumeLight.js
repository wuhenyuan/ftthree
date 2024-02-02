/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-09-21 18:10:16
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-10-07 12:12:11
 * @FilePath: \ftthree\src\light\volumeLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Object3D, Color } from 'three';

const Config = {
  rows: 0,
  cols: 0,
  width: 0,
  height: 0,
  lightCount: { value: 0 },
  resolutionData: { value: null },
  resolutionTexture: { value: null },
  volumeLightTexture: { value: null },
  pixelRatio: { value: 1.0 },
  screenSubdivide: { value: 100 },
  passageCount: { value: 24 }
};

// 体积光类
class VolumeLight extends Object3D {
  constructor(
    color = Math.random() * 0xffffff,
    intensity = Math.random() * 50,
    distance = 50,
    decay = 2
  ) {
    super();

    this.isVolumeLight = true;

    this.type = 'VolumeLight';

    this.name = `light${Config.lightCount.value}`;

    this.color = new Color(color);
    this.intensity = intensity;
    this.distance = distance;

    this.decay = decay;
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
export default VolumeLight;
