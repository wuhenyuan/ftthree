/*
 * @Author: oyzy
 * @Date: 2021-09-01 16:01:07
 * @LastEditTime: 2021-09-10 14:46:46
 * @LastEditors: oyzy
 * @Description:
 * @FilePath: \ftthree\src\Label\popup.js
 */

import { Vector3 } from 'three';

class Popup {
  constructor(options) {
    const { position } = options;
    this.position = new Vector3(position[0], position[1], position[2]);
    return this.marker;
  }
}

export default Popup;
