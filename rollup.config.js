/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 17:47:56
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-06-14 17:41:58
 */
import resolve from 'rollup-plugin-node-resolve';
import babel from 'rollup-plugin-babel';
import { uglify } from 'rollup-plugin-uglify';
import commonjs from '@rollup/plugin-commonjs';
import images from '@rollup/plugin-image';
// import builtins from 'rollup-plugin-node-builtins';
// import globals from 'rollup-plugin-node-globals';

export default {
  input: 'src/index.js',
  plugins: [
    resolve({
      browser: true,
      preferBuiltins: true
    }),
    commonjs({
      runtimeHelpers: true,
      include: ['node_modules', 'node_modules/**', 'node_modules/**/*'],
      externalHelpers: true
    }),
    // globals(),
    // builtins(),
    babel({
      runtimeHelpers: true,
      exclude: 'node_modules/**',
      externalHelpers: true,
      plugins: [['@babel/plugin-transform-runtime']]
    }),
    images({ include: ['**/*.png', '**/*.jpg'] }),
    uglify()
  ],
  output: {
    format: 'umd',
    name: 'ftthree',
    file: 'documentation/.vuepress/public/lib/ftthree.js'
  }
};
