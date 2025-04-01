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
import url from 'rollup-plugin-url';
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
    images({ include: ['**/*.png', '**/*.jpg', '**/*.jpeg'] }),
    url({
      include: ['**/*.tga'],
      limit: 1000000 // 1m 内
    })
    // uglify()
  ],
  output: {
    format: 'umd',
    name: 'ftThree',
    file: 'build/ftthree.js',
    sourcemap: true
  }
  //   output: {
  //   format: 'esm',
  //   name: 'ftThree',
  //   file: 'build/ftthree.module.js'
  // }
};
