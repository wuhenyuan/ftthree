/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-04-26 15:24:06
 * @LastEditors: xjh
 * @LastEditTime: 2022-09-05 11:24:00
 */
import { defineUserConfig } from 'vuepress';
import { hopeTheme } from 'vuepress-theme-hope';
import { searchPlugin } from '@vuepress/plugin-search';

export default defineUserConfig({
  base: '/fte_doc/',
  lang: 'zh-CN',
  title: '凡拓fte API',
  description: '这是我的第一个 VuePress 站点',
  theme: hopeTheme({
    author: false,
    sidebar: 'heading',
    iconAssets: 'iconfont',
    themeColor: {
      green: '#3eaf7c',
      blue: '#2196f3',
      red: '#f26d6d',
      orange: '#fb9b5f'
    },
    themeConfig: {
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
  head: []
});
