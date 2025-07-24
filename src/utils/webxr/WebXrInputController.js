/**
 * @Author: luxiding 80620808+bigbigbig2@users.noreply.github.com
 * @Date: 2025-07-07 15:00:00
 * @LastEditors: luxiding 80620808+bigbigbig2@users.noreply.github.com
 * @LastEditTime: 2025-07-07 15:01:26
 * @FilePath: WebXrInputController.js
 * @Description:
 * @ webxr 手柄输入监听
 * @Copyright (c) 2025 by luxiding, All Rights Reserved.
 */

export default class WebXrInputController {
  constructor(controllers) {
    this.controllers = controllers;
    this.lastStates = [{}, {}];
    this.buttonCallbacks = {}; // { '0-1-down': [fn, ...] }
    this.axisCallbacks = {}; // { '0-0-change': [fn, ...] }
  }

  onButton(idx, btnIdx, type, cb) {
    // console.log('onButton', idx, btnIdx, type);
    const key = `${idx}-${btnIdx}-${type}`;
    if (!this.buttonCallbacks[key]) this.buttonCallbacks[key] = [];
    this.buttonCallbacks[key].push(cb);
  }

  onAxis(idx, axisIdx, cb) {
    // console.log('onAxis', idx, axisIdx);
    const key = `${idx}-${axisIdx}-change`;
    if (!this.axisCallbacks[key]) this.axisCallbacks[key] = [];
    this.axisCallbacks[key].push(cb);
  }

  poll() {
    this.controllers.forEach((controller, idx) => {
      // 优先使用 controller.gamepad（由 connected 事件挂载），兼容 inputSource.gamepad
      const gamepad =
        controller &&
        (controller.gamepad || (controller.inputSource && controller.inputSource.gamepad));
      if (!gamepad) return;
      gamepad.buttons.forEach((btn, btnIdx) => {
        const last = this.lastStates[idx][`btn${btnIdx}`] || { pressed: false };
        if (btn.pressed && !last.pressed) {
          (this.buttonCallbacks[`${idx}-${btnIdx}-down`] || []).forEach(fn => fn());
        }
        if (!btn.pressed && last.pressed) {
          (this.buttonCallbacks[`${idx}-${btnIdx}-up`] || []).forEach(fn => fn());
        }
        this.lastStates[idx][`btn${btnIdx}`] = { pressed: btn.pressed };
      });
      gamepad.axes.forEach((axis, axisIdx) => {
        const last = this.lastStates[idx][`axis${axisIdx}`];
        if (last !== undefined && last !== axis) {
          (this.axisCallbacks[`${idx}-${axisIdx}-change`] || []).forEach(fn => fn(axis));
        }
        this.lastStates[idx][`axis${axisIdx}`] = axis;
      });
      // console.log('gamepad.axes:', idx, gamepad.axes);
      // console.log('poll axes:', idx, gamepad.axes);
    });
  }
}
