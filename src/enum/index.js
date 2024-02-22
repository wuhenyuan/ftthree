/*
 * @Author: janez 2920356983@qq.com
 * @Date: 2024-02-17 15:49:07
 * @LastEditors: janez 2920356983@qq.com
 * @LastEditTime: 2024-02-19 14:52:40
 * @FilePath: \ftthree\src\enum\index.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import {ACESFilmicToneMapping,LinearToneMapping} from 'three';
/**
 * @description 相机类型
 * @enum {string}
 * @readonly
 */
const ProjectionType = {
  /** Orthographic */ Orthographic: 'Orthographic',
  /** Perspective */ Perspective: 'Perspective',
  /** Orthographic */ '2D': '2D',
  /** Perspective */ '3D': '3D'
};

/**
 * The view mode.
 *
 * @enum {string}
 * @readonly
 */
const ViewMode = {
  /** Top */ Top: 'Top',
  /** Bottom */ Bottom: 'Bottom',
  /** Left */ Left: 'Left',
  /** Right */ Right: 'Right',
  /** Front */ Front: 'Front',
  /** Back */ Back: 'Back'
};


/**
 * ToneMappingType
 *
 * @enum {string}
 * @readonly
 */
const ToneMappingType = {
  ACESFilmic: ACESFilmicToneMapping,
  Linear:LinearToneMapping
}

export { ProjectionType, ViewMode,ToneMappingType };
