import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import MainLayout from '@/layouts/MainLayout.vue'
import ScreenLayout from '@/layouts/ScreenLayout.vue'
import MobileShellLayout from '@/layouts/MobileShellLayout.vue'
import MobileAppChromeLayout from '@/layouts/MobileAppChromeLayout.vue'
import { menuConfig, type MenuItemConfig } from './menu'
import { mobileAppRouteChildren } from './mobileAppRoutes'
import { getStoredToken } from '@/stores/auth'

function flattenRoutes(items: MenuItemConfig[]): RouteRecordRaw[] {
  const routes: RouteRecordRaw[] = []
  for (const item of items) {
    if (item.path && item.component) {
      routes.push({
        path: item.path,
        name: item.path.replace(/\//g, '-'),
        meta: { titleKey: item.titleKey },
        component: item.component,
      })
    }
    if (item.children) {
      routes.push(...flattenRoutes(item.children))
    }
  }
  return routes
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/trace/public/:code',
      name: 'trace-public',
      meta: { public: true, titleKey: 'route.tracePublic' },
      component: () => import('@/views/trace/h5/TracePublicH5View.vue'),
    },
    {
      path: '/trace/private/:code',
      name: 'trace-private',
      meta: { public: true, titleKey: 'route.tracePrivate' },
      component: () => import('@/views/trace/h5/TracePrivateH5View.vue'),
    },
    {
      path: '/trace/mock/:page',
      name: 'trace-mock',
      meta: { public: true, titleKey: 'route.traceMock' },
      component: () => import('@/views/trace/h5/TraceMockShortcutView.vue'),
    },
    {
      path: '/trace/share/:cowId',
      name: 'trace-share',
      meta: { public: true, titleKey: 'route.traceShare' },
      component: () => import('@/views/trace/TraceCowArchiveView.vue'),
    },
    {
      path: '/mobile',
      component: MobileShellLayout,
      meta: { titleKey: 'route.mobileWeapp' },
      children: [
        {
          path: '',
          name: 'mobile-weapp',
          meta: { titleKey: 'route.mobileWeapp' },
          component: () => import('@/views/mobile/MobileWeappPortalView.vue'),
        },
        {
          path: 'app',
          component: MobileAppChromeLayout,
          redirect: '/mobile/app/dashboard',
          children: mobileAppRouteChildren,
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/login/index.vue'),
    },
    {
      path: '/screen',
      component: ScreenLayout,
      redirect: '/screen/overview',
      meta: { titleKey: 'route.screenData' },
      children: [
        {
          path: 'overview',
          name: 'screen-overview',
          component: () => import('@/views/screen/BigScreenView.vue'),
        },
        {
          path: 'breeding',
          name: 'screen-breeding',
          component: () => import('@/views/screen/BreedingScreenView.vue'),
        },
        {
          path: 'fund',
          name: 'screen-fund',
          component: () => import('@/views/screen/FundScreenView.vue'),
        },
      ],
    },
    {
      path: '/',
      component: MainLayout,
      redirect: '/dashboard',
      children: [
        { path: 'project/management', redirect: '/project/task' },
        ...flattenRoutes(menuConfig),
        {
          path: 'base/cow/farmer/:farmerId',
          name: 'base-cow-farmer',
          meta: { titleKey: 'route.cowFarmerDetail' },
          component: () => import('@/views/base/CowFarmerDetailView.vue'),
        },
        {
          path: 'trace/archive/:cowId',
          name: 'trace-archive',
          meta: { titleKey: 'route.traceCowArchive' },
          component: () => import('@/views/trace/TraceCowArchiveView.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const token = getStoredToken()

  if (to.meta.public === true) {
    return true
  }

  if (to.path === '/login') {
    if (token) return '/dashboard'
    return true
  }

  if (!token) {
    return '/login'
  }

  return true
})

router.afterEach((to) => {
  const mobileShell = to.path === '/mobile' || to.path.startsWith('/mobile/')
  document.documentElement.classList.toggle('mobile-shell-active', mobileShell)
})

export default router
