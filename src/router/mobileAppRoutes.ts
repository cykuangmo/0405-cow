import type { RouteRecordRaw } from 'vue-router'

/** 小程序壳内业务路由，与 / 下路径一致，前缀为 /mobile/app */
export const mobileAppRouteChildren: RouteRecordRaw[] = [
  {
    path: 'dashboard',
    name: 'mobile-app-dashboard',
    meta: { titleKey: 'menu.dashboard' },
    component: () => import('@/views/dashboard/IndexView.vue'),
  },
  {
    path: 'base/region',
    name: 'mobile-app-base-region',
    meta: { titleKey: 'menu.baseRegion' },
    component: () => import('@/views/base/RegionView.vue'),
  },
  {
    path: 'base/farmer',
    name: 'mobile-app-base-farmer',
    meta: { titleKey: 'menu.baseFarmer' },
    component: () => import('@/views/base/FarmerView.vue'),
  },
  {
    path: 'base/cow',
    name: 'mobile-app-base-cow',
    meta: { titleKey: 'menu.baseCow' },
    component: () => import('@/views/base/CowView.vue'),
  },
  {
    path: 'base/cow/farmer/:farmerId',
    name: 'mobile-app-base-cow-farmer',
    meta: { titleKey: 'route.cowFarmerDetail' },
    component: () => import('@/views/base/CowFarmerDetailView.vue'),
  },
  {
    path: 'breeding/eliminate',
    name: 'mobile-app-breeding-eliminate',
    meta: { titleKey: 'menu.breedingEliminate' },
    component: () => import('@/views/breeding/EliminateView.vue'),
  },
  {
    path: 'breeding/castration',
    name: 'mobile-app-breeding-castration',
    meta: { titleKey: 'menu.breedingCastration' },
    component: () => import('@/views/breeding/CastrationView.vue'),
  },
  {
    path: 'breeding/immunity',
    name: 'mobile-app-breeding-immunity',
    meta: { titleKey: 'menu.breedingImmunity' },
    component: () => import('@/views/breeding/ImmunityView.vue'),
  },
  {
    path: 'breeding/mating',
    name: 'mobile-app-breeding-mating',
    meta: { titleKey: 'menu.breedingMating' },
    component: () => import('@/views/breeding/MatingView.vue'),
  },
  {
    path: 'breeding/milk',
    name: 'mobile-app-breeding-milk',
    meta: { titleKey: 'menu.breedingMilk' },
    component: () => import('@/views/breeding/MilkView.vue'),
  },
  {
    path: 'trace/manage',
    name: 'mobile-app-trace-manage',
    meta: { titleKey: 'menu.traceManage' },
    component: () => import('@/views/trace/TraceManageView.vue'),
  },
  {
    path: 'trace/archive/:cowId',
    name: 'mobile-app-trace-archive',
    meta: { titleKey: 'route.traceCowArchive' },
    component: () => import('@/views/trace/TraceCowArchiveView.vue'),
  },
  {
    path: 'project/task',
    name: 'mobile-app-project-task',
    meta: { titleKey: 'menu.projectTaskIndicator' },
    component: () => import('@/views/project/ProjectManagementView.vue'),
  },
  {
    path: 'project/farmer',
    name: 'mobile-app-project-farmer',
    meta: { titleKey: 'menu.projectFarmerApply' },
    component: () => import('@/views/project/ProjectManagementView.vue'),
  },
  {
    path: 'project/purchase',
    name: 'mobile-app-project-purchase',
    meta: { titleKey: 'menu.projectPurchaseAccept' },
    component: () => import('@/views/project/ProjectManagementView.vue'),
  },
  {
    path: 'project/fund',
    name: 'mobile-app-project-fund',
    meta: { titleKey: 'menu.projectFundPayout' },
    component: () => import('@/views/project/ProjectManagementView.vue'),
  },
  {
    path: 'project/progress',
    name: 'mobile-app-project-progress',
    meta: { titleKey: 'menu.projectProgressAlert' },
    component: () => import('@/views/project/ProjectManagementView.vue'),
  },
  {
    path: 'project/notice',
    name: 'mobile-app-project-notice',
    meta: { titleKey: 'menu.projectPublicNotice' },
    component: () => import('@/views/project/ProjectManagementView.vue'),
  },
  {
    path: 'stats/overview',
    name: 'mobile-app-stats-overview',
    meta: { titleKey: 'menu.statsOverview' },
    component: () => import('@/views/stats/OverviewView.vue'),
  },
  {
    path: 'stats/fund',
    name: 'mobile-app-stats-fund',
    meta: { titleKey: 'menu.statsFund' },
    component: () => import('@/views/stats/FundView.vue'),
  },
  {
    path: 'stats/report',
    name: 'mobile-app-stats-report',
    meta: { titleKey: 'menu.statsReport' },
    component: () => import('@/views/stats/ReportView.vue'),
  },
  {
    path: 'system/user',
    name: 'mobile-app-system-user',
    meta: { titleKey: 'menu.systemUser' },
    component: () => import('@/views/system/UserView.vue'),
  },
  {
    path: 'system/role',
    name: 'mobile-app-system-role',
    meta: { titleKey: 'menu.systemRole' },
    component: () => import('@/views/system/RoleView.vue'),
  },
  {
    path: 'system/log',
    name: 'mobile-app-system-log',
    meta: { titleKey: 'menu.systemLog' },
    component: () => import('@/views/system/LogView.vue'),
  },
]
