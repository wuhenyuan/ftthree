/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-20 17:44:48
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 18:09:57
 * @FilePath: \ftthree\src\Object\light\lightHash.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */


// light hash
class LightHash {
  constructor() {
    this._factor = new Uint16Array(8);
  }

  update(lights) {
    this._factor[0] = lights.useAmbient ? 1 : 0;
    this._factor[1] = lights.hemisNum;
    this._factor[2] = lights.directsNum;
    this._factor[3] = lights.pointsNum;
    this._factor[4] = lights.spotsNum;
    this._factor[5] = lights.directShadowNum;
    this._factor[6] = lights.pointShadowNum;
    this._factor[7] = lights.spotShadowNum;
  }

  compare(factor) {
    if (!factor) {
      return false;
    }
    for (let i = 0, l = factor.length; i < l; i++) {
      if (this._factor[i] !== factor[i]) {
        return false;
      }
    }
    return true;
  }

  copyTo(factor) {
    let f = factor;
    if (!f) {
      f = new this._factor.constructor(this._factor.length);
    }
    f.set(this._factor);
    return f;
  }
}

export default LightHash;
