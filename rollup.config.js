/*
 * @Description:
 * @Autor: xjh
 * @Date: 2021-09-08 17:47:56
 * @LastEditors: xjh
 * @LastEditTime: 2023-04-26 22:16:31
 */
import resolve from 'rollup-plugin-node-resolve';
import babel from 'rollup-plugin-babel';
import { uglify } from 'rollup-plugin-uglify';
import commonjs from '@rollup/plugin-commonjs';
import images from '@rollup/plugin-image';
// import builtins from 'rollup-plugin-node-builtins';
// import globals from 'rollup-plugin-node-globals';
import alias from '@rollup/plugin-alias';
import path from 'path';

export default {
  input: 'src/index.js',
  plugins: [
    // 1️⃣ alias 放在最前面
    alias({
      entries: [{ find: '@three', replacement: path.resolve(__dirname, 'node_modules/three') }]
    }),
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
    images({ include: ['**/*.png', '**/*.jpg', '**/*.jpeg'] }),
    uglify()
  ],
  output: {
    format: 'umd',
    name: 'ftThree',
    // file: 'build/ftthree.js',
    file: '../cloud-bi/public/cdn/fte/ftthree.js',
    sourcemap: true
  }
  //   output: {
  //   format: 'esm',
  //   name: 'ftThree',
  //   file: 'build/ftthree.module.js'
  // }
};
