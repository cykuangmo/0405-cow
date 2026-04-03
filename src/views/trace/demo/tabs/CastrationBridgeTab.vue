<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  NCard,
  NSpace,
  NButton,
  NIcon,
  NStatistic,
  NGrid,
  NGi,
  NDivider,
  NTag,
} from 'naive-ui'
import { OpenOutline, PersonOutline, StatsChartOutline, WarningOutline } from '@vicons/ionicons5'
import { useBreedingCastrationStore } from '@/stores/breeding/castration'
import { storeToRefs } from 'pinia'

const router = useRouter()
const castrationStore = useBreedingCastrationStore()
const { stats, rows } = storeToRefs(castrationStore)
const officerPerformance = castrationStore.officerPerformance

const rateText = computed(() => `${stats.value.completionRate}%`)

function goFull() {
  router.push('/breeding/castration')
}
</script>

<template>
  <div class="cast-bridge">
    <NCard title="去势申请 Demo（与养殖业务整合）" size="small" class="block">
      <p class="muted">
        完整表单、村级初审 / 乡级复审、实施照片、防疫员绩效等已在「公牛去势」菜单中实现。此处提供入口与关键统计静态展示。
      </p>
      <NButton type="primary" @click="goFull">
        <template #icon>
          <NIcon :component="OpenOutline" />
        </template>
        进入完整去势申请流程
      </NButton>
    </NCard>

    <NCard title="任务与归档（演示数据）" size="small" class="block">
      <NGrid :cols="4" :x-gap="16" :y-gap="12" responsive="screen">
        <NGi>
          <NStatistic label="总申请（演示）" :value="stats.total" />
        </NGi>
        <NGi>
          <NStatistic label="已归档" :value="stats.archived" />
        </NGi>
        <NGi>
          <NStatistic label="完成率" :value="rateText" />
        </NGi>
        <NGi>
          <NStatistic label="待处理" :value="rows.filter((r) => r.status !== 'archived' && r.status !== 'rejected').length" />
        </NGi>
      </NGrid>
    </NCard>

    <NCard title="备案防疫员绩效（静态）" size="small" class="block">
      <p class="muted">体现绩效考核、补贴发放展示效果（数据来自现有 mock）。</p>
      <div class="perf-list">
        <div v-for="(p, idx) in officerPerformance" :key="idx" class="perf-row">
          <NIcon :component="PersonOutline" />
          <span class="name">{{ p.officerName }}</span>
          <NTag size="small" :bordered="false">完成 {{ p.tasksCompleted }}/{{ p.tasksAssigned }} 单</NTag>
          <NTag size="small" type="success" :bordered="false">合格率 {{ p.passRatePercent }}%</NTag>
          <NTag size="small" type="info" :bordered="false">
            完成率 {{ p.tasksAssigned ? Math.round((p.tasksCompleted / p.tasksAssigned) * 100) : 0 }}%
          </NTag>
        </div>
      </div>
    </NCard>

    <NCard title="角色说明（演示）" size="small" class="block">
      <NSpace vertical>
        <span>村级操作员 / 防疫员身份选择、关联农户、公牛数量与月龄等，请在完整流程页中操作。</span>
        <NTag size="small">备案防疫员可执行实施录入（演示文案）</NTag>
      </NSpace>
      <NDivider />
      <NButton @click="goFull">
        <template #icon>
          <NIcon :component="StatsChartOutline" />
        </template>
        打开统计与审核界面
      </NButton>
      <p class="muted gap-top">
        异常预警（牛只死亡、疫病）可在「异常预警」Tab 中触发演示；与去势模块异常 Alert 互为补充。
      </p>
      <NButton quaternary size="small" @click="router.push('/breeding/castration')">
        <template #icon>
          <NIcon :component="WarningOutline" />
        </template>
        跳转后查看页面内异常预警区
      </NButton>
    </NCard>
  </div>
</template>

<style scoped>
.cast-bridge {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.block {
  border-radius: 10px;
}
.muted {
  color: #888;
  font-size: 13px;
  margin: 0 0 12px;
  line-height: 1.5;
}
.gap-top {
  margin-top: 12px;
}
.perf-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.perf-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #fafafa;
  border-radius: 8px;
}
.name {
  font-weight: 500;
  min-width: 72px;
}
</style>
