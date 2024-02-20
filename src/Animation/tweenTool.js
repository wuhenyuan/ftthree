/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-01-31 15:14:42
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-18 17:06:52
 * @FilePath: \ftthree\src\animation\tweenManager.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */


import TWEEN from '@tweenjs/tween.js';

/**
 * @description 创建补间动画
 * @param {object} from - 初始化
 * @param {object} to - 目标
 * @param {number} duration- - 动画持续时间（以毫秒为单位）
 * @param   duration
 * @param {number} delayTime -  延迟时间（以毫秒为单位）
 * @param {string} lerpType -   缓动类型
 * @returns
 */
function createTween(from, to, duration, delayTime = 0, lerpType = TWEEN.Easing.Linear.None) {
    return new TWEEN.Tween(from).to(to, duration).delay(delayTime).easing(lerpType);
}

// eslint-disable-next-line import/prefer-default-export
export {createTween}
