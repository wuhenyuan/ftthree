/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-04-26 15:24:06
 * @LastEditors: xjh
 * @LastEditTime: 2022-08-15 09:38:17
 */
const { hopeTheme } = require('vuepress-theme-hope');
const { searchPlugin } = require('@vuepress/plugin-search');

module.exports = {
  base: '/fte_doc/',
  lang: 'zh-CN',
  title: '凡拓fte API',
  description: '这是我的第一个 VuePress 站点',
  theme: hopeTheme({
    themeConfig: {
      sidebar: ['/', '/code/'],
      mdEnhance: {
        enableAll: true,
        presentation: {
          plugins: ['search']
        }
      },
      displayAllHeaders: true,
      breadcrumb: true
    }
  }),
  plugins: [
    searchPlugin({
      // 配置项
      locales: {
        '/': {
          placeholder: '搜索'
        },
        '/zh/': {
          placeholder: '搜索'
        }
      }
    })
  ],
  head: [
    // ['script', { src: 'http://10.0.9.140:5500/build/ftthree.js' }],
    // ['script', { src: 'http://10.0.9.140:5500/build/three.js' }],
    // ['script', { src: 'http://10.0.9.140:5500/build/dat.gui.min.js' }]
  ]
};
