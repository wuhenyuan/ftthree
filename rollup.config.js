/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 17:47:56
 * @LastEditors: xjh
 * @LastEditTime: 2023-04-26 22:16:31
 */
import resolve from 'rollup-plugin-node-resolve';
import babel from 'rollup-plugin-babel';
import commonjs from '@rollup/plugin-commonjs';
import images from '@rollup/plugin-image';
import json from '@rollup/plugin-json';
// import builtins from 'rollup-plugin-node-builtins';
// import globals from 'rollup-plugin-node-globals';
import { uglify } from 'rollup-plugin-uglify';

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
    json(),
    // globals(),
    // builtins(),
    babel({
      runtimeHelpers: true,
      exclude: 'node_modules/**',
      externalHelpers: true,
      plugins: [['@babel/plugin-transform-runtime']]
    }),
    // uglify(),
    images({ include: ['**/*.png', '**/*.jpg', '**/*.jpeg'] })
  ],
  output: {
    format: 'umd',
    name: 'ftThree',
    sourcemap: true,
    // file: 'build/ftthree.js'
    file: '../cloud-bi/public/cdn/fte/ftthree.js'
  }
  //   output: {
  //   format: 'esm',
  //   name: 'ftThree',
  //   file: 'build/ftthree.module.js'
  // }
};
