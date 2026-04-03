<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NCard, NIcon } from 'naive-ui'
import { ArrowBackOutline } from '@vicons/ionicons5'

const route = useRoute()
const router = useRouter()

const page = computed(() => String(route.params.page ?? ''))

const title = computed(() => {
  if (page.value === 'info-update') return '信息更新（演示）'
  if (page.value === 'immunity') return '免疫录入（演示）'
  return '演示页'
})

const desc = computed(() =>
  page.value === 'info-update'
    ? '本页为快捷入口占位，无实际操作，仅用于演示从溯源 H5 底部跳转的流程衔接。'
    : '本页为免疫录入占位，无实际操作，仅用于演示流程衔接。',
)
</script>

<template>
  <div class="mock-page">
    <header class="mock-page__bar">
      <NButton quaternary circle @click="router.back()">
        <template #icon>
          <NIcon :component="ArrowBackOutline" />
        </template>
      </NButton>
      <span class="mock-page__title">{{ title }}</span>
    </header>
    <NCard :title="title" size="small">
      <p class="mock-page__text">{{ desc }}</p>
      <NButton type="primary" @click="router.push('/login')">返回登录后管理端</NButton>
    </NCard>
  </div>
</template>

<style scoped>
.mock-page {
  min-height: 100vh;
  padding: 12px;
  background: #f5f5f5;
  box-sizing: border-box;
}
.mock-page__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.mock-page__title {
  font-weight: 600;
}
.mock-page__text {
  color: #666;
  line-height: 1.6;
  margin: 0 0 16px;
}
</style>
