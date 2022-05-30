import { defineAsyncComponent } from 'vue'

export const layoutComponents = {
  "404": defineAsyncComponent(() => import("E:/项目/S/ftthree/node_modules/vuepress-theme-hope/lib/client/layouts/404.js")),
  "Layout": defineAsyncComponent(() => import("E:/项目/S/ftthree/node_modules/vuepress-theme-hope/lib/client/layouts/Layout.js")),
}
