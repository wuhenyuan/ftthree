/*
 * @Description:
 * @Autor: xjh
 * @Date: 2022-06-13 19:57:36
 * @LastEditors: xjh
 * @LastEditTime: 2022-06-13 19:58:59
 */
export const data = {
  key: 'v-146a1089',
  path: '/code/',
  title: 'fte 开发文档',
  lang: 'zh-CN',
  frontmatter: {},
  excerpt: '',
  headers: [
    {
      level: 2,
      title: '核心类',
      slug: '核心类',
      children: []
    },
    {
      level: 2,
      title: '镜头控制类',
      slug: '镜头控制类',
      children: []
    },
    {
      level: 2,
      title: '效果类',
      slug: '效果类',
      children: []
    },
    {
      level: 2,
      title: '动画',
      slug: '动画',
      children: []
    }
  ],
  readingTime: {
    minutes: 1.28,
    words: 383
  },
  filePathRelative: 'code/README.md'
};

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
  if (__VUE_HMR_RUNTIME__.updatePageData) {
    __VUE_HMR_RUNTIME__.updatePageData(data);
  }
}

if (import.meta.hot) {
  import.meta.hot.accept(({ data }) => {
    __VUE_HMR_RUNTIME__.updatePageData(data);
  });
}
