/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-21 20:23:43
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-04-20 10:11:19
 * @FilePath: \ftthree\src\dayNightConvert\dayNightConvert.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import CubeSkyBox from './cubeSkyBox';
import ModelConvert from './modelConvert';

/**
 * @description  多种场景风格之间互相平滑转换
 * @param {Viewer} viewer - 场景类
 * @param {object} opts - 参数
 */
class DayNightConvert {
  constructor(viewer, opts) {
    this.viewer = viewer;
    this.skybox = new CubeSkyBox(viewer, opts);
    if (opts.data && opts.data.length > 0) {
      this.modelConvert = new ModelConvert(viewer, opts);
    }
  }

  /**
   * @description 动画开启
   * @param {boolean} isDay - 是否白天
   * @param {number} time - 动画时长
   * @param {Function}callback - 动画时长
   */
  changeDay(isDay, time, callback) {
    const that = this;
    return new Promise(resolve => {
      that.viewer.createTween({
        startObject: {
          x: isDay ? 1 : 0
        },
        endObject: {
          x: !isDay ? 1 : 0
        },
        update(object) {
          that.skybox.time.value = object.x;
          if (that.modelConvert) that.modelConvert.time.value = object.x;
          if (callback) callback();
        },
        duration: time,
        done() {
          resolve();
        }
      });
    });
  }
}
export default DayNightConvert;
