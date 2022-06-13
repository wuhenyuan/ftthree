/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-13 17:54:07
 * @LastEditors: xjh
 * @LastEditTime: 2022-06-13 17:55:07
 */
import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'path';

export default ({ mode }) =>
  defineConfig({
    plugins: [],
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
      port: 4440, // 设置服务启动端口号
      open: true, // 设置服务启动时是否自动打开浏览器
      cors: true, // 允许跨域
      host: '0.0.0.0'
      // 设置代理，根据我们项目实际情况配置
      // proxy: {
      //   '/api': {
      //     target: 'http://xxx.xxx.xxx.xxx:8000',
      //     changeOrigin: true,
      //     secure: false,
      //     rewrite: (path) => path.replace('/api/', '/')
      //   }
      // }
    }
  });
