export const data = {
  "key": "v-2734641b",
  "path": "/newCode/",
  "title": "",
  "lang": "zh-CN",
  "frontmatter": {},
  "excerpt": "",
  "headers": [
    {
      "level": 3,
      "title": "Welcome to API",
      "slug": "welcome-to-api",
      "children": []
    }
  ],
  "readingTime": {
    "minutes": 0.01,
    "words": 3
  },
  "filePathRelative": "newCode/README.md"
}

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept()
  if (__VUE_HMR_RUNTIME__.updatePageData) {
    __VUE_HMR_RUNTIME__.updatePageData(data)
  }
}

if (import.meta.hot) {
  import.meta.hot.accept(({ data }) => {
    __VUE_HMR_RUNTIME__.updatePageData(data)
  })
}
