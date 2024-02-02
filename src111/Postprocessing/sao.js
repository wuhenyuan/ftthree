/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2022-06-08 11:57:45
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-08 20:09:14
 * @FilePath: \ftthree\src\Postprocessing\sao.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

/**
 * @description 设置sao参数
 * @param {Composer} composer - 后处理类
 * @param {object} root0 - 参数
 * @param {number} root0.saoBias - bias
 * @param {number} root0.saoIntensity - 强度
 * @param {number} root0.saoScale - 比例
 * @param {number} root0.saoKernelRadius - 半径
 * @param {number}root0.saoMinResolution - 分辨率
 */
function setSaoParams(
  composer,
  { saoBias, saoIntensity, saoScale, saoKernelRadius, saoMinResolution }
) {
  const effect = composer;
  effect.composerEnabled = true;
  effect.enableSaoPass(true);
  effect.saoPass.params.saoBias = saoBias; // -1 - 1
  effect.saoPass.params.saoIntensity = saoIntensity; // 0 - 1
  effect.saoPass.params.saoScale = saoScale; // 0 - 10
  effect.saoPass.params.saoKernelRadius = saoKernelRadius; // 1 - 100
  effect.saoPass.params.saoMinResolution = saoMinResolution; // 0 - 1
}

/**
 * @description 设置环境光遮蔽参数
 * @param {Composer} composer - 后处理类
 * @param {object} root0 -参数
 * @param {number} root0.kernelRadius -半径
 * @param {number} root0.maxDistance - 最大距离
 * @param {number} root0.minDistance -最小距离
 */
function setSsaoParams(composer, { kernelRadius, maxDistance, minDistance }) {
  const effect = composer;
  effect.composerEnabled = true;
  effect.enableSsaoPass(true);
  effect.ssaoPass.kernelRadius = kernelRadius;
  effect.ssaoPass.maxDistance = maxDistance;
  effect.ssaoPass.minDistance = minDistance;
}
export { setSaoParams, setSsaoParams };
