/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-13 17:54:07
 * @LastEditors: wenrongz 2920356983@qq.com
 * @LastEditTime: 2022-08-11 18:06:41
 */
import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'path';
import glsl from 'vite-plugin-glsl';
import fs from 'fs';

export default ({ mode }) =>
  defineConfig({
    plugins: [
      glsl({
        // 可选配置项，比如：
        // defaultExtension: 'glsl',
        // include: ['**/*.glsl', '**/*.vs', '**/*.fs', '**/*.vert', '**/*.frag'],
        compress: false // 是否压缩
      })
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src') // 设置 `@` 指向 `src` 目录
      }
    },
    base: './', // 设置打包路径
    define: {
      'process.env': {
        BASE_URL: loadEnv(mode, process.cwd()).VITE_BASE_URL
      }
    },
    server: {
      port: 4400, // 设置服务启动端口号
      open: true, // 设置服务启动时是否自动打开浏览器
      cors: true, // 允许跨域
      host: '0.0.0.0',
      hmr: true // 配置自动刷新
      // https: {
      //   key: fs.readFileSync('./localhost-key.pem'),
      //   cert: fs.readFileSync('./localhost-cert.pem')
      // },
      // proxy: {
      //   // 匹配所有包含 /version-test 的请求路径
      //   '^/version-test/.*': {
      //     target: 'http://10.0.3.243:60034',
      //     changeOrigin: true,
      //     secure: false
      //   }
      // }
    }
  });
