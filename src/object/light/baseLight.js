/*
 * @Author: wenrongz 2920356983@qq.com
 * @Date: 2024-02-02 11:19:21
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2024-02-04 12:02:28
 * @FilePath: \ftthree\src\object\light\baseLight.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { Light } from 'three';

class BaseLight extends Light {
  constructor(options) {
    super();
    if (!options) {
      throw new Error('Invalid options when creating entity.');
    }
  }
}

export default BaseLight;
