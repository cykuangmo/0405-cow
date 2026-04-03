/// <reference types="vite/client" />
/// <reference types="element-plus/global" />

import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: string
  }
}
