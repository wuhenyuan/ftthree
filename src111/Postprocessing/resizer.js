/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2023-06-07 11:47:39
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2023-06-07 15:49:28
 * @FilePath: \ftthree\src\Postprocessing\resizr.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Vector2 } from 'three';

class Resizer {
  constructor(e, t, i, n = 1) {
    this.resizable = e;
    this.base = new Vector2(1, 1);
    this.target = new Vector2(t, i);
    this.s = n;
  }

  get scale() {
    return this.s;
  }

  set scale(e) {
    this.s = e;
    this.target.x = -1;
    this.target.y = -1;
    this.resizable.setSize(this.base.x, this.base.y);
  }

  get width() {
    const e = this.base;
    const t = this.target;
    const i =
      // eslint-disable-next-line no-nested-ternary
      t.x !== -1 ? t.x : t.y !== -1 ? Math.round(t.y * (e.x / e.y)) : Math.round(e.x * this.s);
    return i;
  }

  set width(e) {
    this.target.x = e;
    this.resizable.setSize(this.base.x, this.base.y);
  }

  get height() {
    const e = this.base;
    const t = this.target;
    const i =
      // eslint-disable-next-line no-nested-ternary
      t.y !== -1 ? t.y : t.x !== -1 ? Math.round(t.x / (e.x / e.y)) : Math.round(e.y * this.s);
    return i;
  }

  set height(e) {
    this.target.y = e;
    this.resizable.setSize(this.base.x, this.base.y);
  }

  static get AUTO_SIZE() {
    return -1;
  }
}

export default Resizer;
