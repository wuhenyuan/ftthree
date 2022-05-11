/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 17:47:56
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-05-10 15:11:55
 */
import resolve from 'rollup-plugin-node-resolve';
import babel from 'rollup-plugin-babel';
import { uglify } from 'rollup-plugin-uglify';
import commonjs from '@rollup/plugin-commonjs';
import images from '@rollup/plugin-image';

module.exports = {
  input: 'src/index.js',
  plugins: [
    resolve(),
    babel({
      runtimeHelpers: true,
      exclude: 'node_modules/**',
      externalHelpers: true
    }),
    images({ include: ['**/*.png', '**/*.jpg'] }),
    uglify(),
    commonjs({
      runtimeHelpers: true,
      include: ['node_modules', 'node_modules/**', 'node_modules/**/*'],
      externalHelpers: true
    })
  ],
  output: {
    format: 'umd',
    name: 'ftthree',
    file: 'documentation/.vuepress/public/lib/ftthree.js'
  }
};
