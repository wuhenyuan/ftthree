/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-20 21:08:00
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-20 21:51:18
 * @FilePath: \ftthree\src\Object\Light\HemisphereLightNode.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { Color, HemisphereLight,HemisphereLightHelper } from "three";


class HemisphereLightNode extends HemisphereLight {
    constructor(skyColor, groundColor, intensity) {
        super(skyColor, intensity);
        this.groundColor = new Color(groundColor!==undefined ?groundColor:0xffffff);
        this.isHelper = false;
        this.helper = new HemisphereLightHelper(this,5);
    }

    set isHelper(value) {
        this.helper.visible = value;
    }

    get isHelper() {
        return this._isHelper;
    }
  

}

export default HemisphereLightNode;