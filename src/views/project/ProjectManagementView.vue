<script setup lang="ts">
import { computed, markRaw, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { NCard, NSpace, NRadioGroup, NRadioButton } from 'naive-ui'
import TaskIndicatorTab from './tabs/TaskIndicatorTab.vue'
import FarmerApplyTab from './tabs/FarmerApplyTab.vue'
import PurchaseAcceptTab from './tabs/PurchaseAcceptTab.vue'
import FundPayoutTab from './tabs/FundPayoutTab.vue'
import ProgressAlertTab from './tabs/ProgressAlertTab.vue'
import PublicNoticeTab from './tabs/PublicNoticeTab.vue'
import { useProjectFlowMockStore } from '@/stores/project/flowMock'
import { storeToRefs } from 'pinia'

const { t } = useI18n()
const route = useRoute()
const flowStore = useProjectFlowMockStore()
const { demoRole } = storeToRefs(flowStore)

const pathToPane: Record<string, string> = {
  '/project/task': 'task',
  '/project/farmer': 'farmer',
  '/project/purchase': 'purchase',
  '/project/fund': 'fund',
  '/project/progress': 'progress',
  '/project/notice': 'notice',
}

function normalizeProjectPath(path: string) {
  if (path.startsWith('/mobile/app')) {
    const rest = path.slice('/mobile/app'.length) || '/project/task'
    return rest
  }
  return path
}

const paneComponents = {
  task: markRaw(TaskIndicatorTab),
  farmer: markRaw(FarmerApplyTab),
  purchase: markRaw(PurchaseAcceptTab),
  fund: markRaw(FundPayoutTab),
  progress: markRaw(ProgressAlertTab),
  notice: markRaw(PublicNoticeTab),
} as const

const activePane = computed(() => pathToPane[normalizeProjectPath(route.path)] ?? 'task')
const currentComponent = computed(() => paneComponents[activePane.value as keyof typeof paneComponents])

const pageTitle = computed(() =>
  route.meta.titleKey ? t(String(route.meta.titleKey)) : t('menu.projectGroup'),
)

const roleModel = computed<'county' | 'township' | 'village'>({
  get: () => demoRole.value,
  set: (v) => {
    flowStore.$patch({ demoRole: v })
  },
})

const filterFlash = ref(false)
watch(demoRole, () => {
  filterFlash.value = true
  window.setTimeout(() => {
    filterFlash.value = false
  }, 420)
})
</script>

<template>
  <NCard class="page-card page-card--fill" :title="pageTitle" :bordered="false">
    <template #header-extra>
      <NSpace align="center" wrap :size="12" class="project-mgmt__filters">
        <span class="project-mgmt__filter-label">{{ t('projectMgmt.rolePerspective') }}</span>
        <NRadioGroup v-model:value="roleModel" size="small">
          <NRadioButton value="county">{{ t('projectMgmt.roleCounty') }}</NRadioButton>
          <NRadioButton value="township">{{ t('projectMgmt.roleTownship') }}</NRadioButton>
          <NRadioButton value="village">{{ t('projectMgmt.roleVillage') }}</NRadioButton>
        </NRadioGroup>
      </NSpace>
    </template>

    <div class="base-page base-page--table">
      <div
        class="project-mgmt__body"
        :class="{ 'project-mgmt__body--filter-flash': filterFlash }"
      >
        <component :is="currentComponent" :key="activePane" />
      </div>
    </div>
  </NCard>
</template>

<style scoped>
.project-mgmt__filters {
  flex-wrap: wrap;
  justify-content: flex-end;
}
.project-mgmt__filter-label {
  font-size: 13px;
  color: var(--n-text-color-3);
  white-space: nowrap;
}
.project-mgmt__body {
  min-height: 360px;
  padding-top: 4px;
  border-radius: 8px;
  transition: background-color 0.35s ease;
}
.project-mgmt__body--filter-flash {
  background-color: color-mix(in srgb, var(--theme-primary, #679d3f) 8%, transparent);
}
</style>
