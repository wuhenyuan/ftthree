/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 17:47:56
 * @LastEditors: xjh
 * @LastEditTime: 2021-09-17 17:28:53
 */
import resolve from 'rollup-plugin-node-resolve';
import babel from 'rollup-plugin-babel';
import { uglify } from 'rollup-plugin-uglify';
import commonjs from '@rollup/plugin-commonjs';
import images from '@rollup/plugin-image';
// export default {
//     input: 'src/index.js',
//     output: {
//         name:'ftthree',
//         file: 'ftthree.min.js',
//         format: 'cjs'
//     },
//     plugins: [
//         resolve(),
//         babel({
//             exclude: 'node_modules/**'
//         }),
//         uglify(),
//     ]
// }

module.exports = {
  input: 'src/index.js',
  plugins: [
    resolve(),
    babel({
      exclude: 'node_modules/**'
    }),
    images({ include: ['**/*.png', '**/*.jpg'] }),
    uglify(),
    commonjs({
      include: 'node_modules/**'
    })
  ],
  output: {
    format: 'umd',
    name: 'ftthree',
    file: 'build/ftthree.js'
  }
};
