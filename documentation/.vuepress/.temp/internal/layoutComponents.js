import { defineAsyncComponent } from 'vue'

export const layoutComponents = {
  "404": defineAsyncComponent(() => import("F:/frontop/code/ftthree_vite_vuepress/node_modules/vuepress-theme-hope/lib/client/layouts/404.js")),
  "Layout": defineAsyncComponent(() => import("F:/frontop/code/ftthree_vite_vuepress/node_modules/vuepress-theme-hope/lib/client/layouts/Layout.js")),
}
