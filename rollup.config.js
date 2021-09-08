import resolve from 'rollup-plugin-node-resolve';
import babel from 'rollup-plugin-babel';
import { uglify } from 'rollup-plugin-uglify';
import commonjs from '@rollup/plugin-commonjs';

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
