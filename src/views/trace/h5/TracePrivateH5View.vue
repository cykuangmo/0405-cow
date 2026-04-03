<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NCard, NDivider, NIcon, NSpace, NTag } from 'naive-ui'
import { ArrowBackOutline, DocumentAttachOutline } from '@vicons/ionicons5'
import { getTraceCowByCode } from '@/mock/trace/demoHub'

const route = useRoute()
const router = useRouter()

const code = computed(() => String(route.params.code ?? ''))
const cow = computed(() => getTraceCowByCode(code.value))
</script>

<template>
  <div class="trace-h5 trace-h5--private">
    <header class="trace-h5__bar">
      <NButton quaternary circle @click="router.back()">
        <template #icon>
          <NIcon :component="ArrowBackOutline" />
        </template>
      </NButton>
      <span class="trace-h5__title">奶牛溯源（权限内 · 演示）</span>
    </header>

    <div v-if="!cow" class="trace-h5__empty">
      <p>未找到演示数据。</p>
    </div>

    <template v-else>
      <div class="trace-h5__banner">
        <NTag type="success" size="small">模拟已登录</NTag>
        <span>以下为监管/业务端可见全量信息（静态演示，不做真实权限校验）。</span>
      </div>

      <NCard title="基础档案" class="trace-h5__card" size="small">
        <div class="trace-h5__kv">
          <span class="k">耳标号</span>
          <span class="v mono">{{ cow.code }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">奶牛编号</span>
          <span class="v">{{ cow.cowNo }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">出生日期</span>
          <span class="v">{{ cow.birthDate }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">品种 / 养殖户</span>
          <span class="v">{{ cow.breed }} · {{ cow.farmer }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">区划</span>
          <span class="v">{{ cow.township }} · {{ cow.village }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">在栏状态</span>
          <span class="v">{{ cow.archiveStatus }}</span>
        </div>
        <div v-if="cow.archived" class="trace-h5__archive">
          <NTag type="warning" size="small">档案归档</NTag>
          <span>历史数据可溯源查看；不可删除、不可篡改（演示）。</span>
        </div>
      </NCard>

      <NCard title="资金与项目（演示）" class="trace-h5__card" size="small">
        <p class="trace-h5__para">{{ cow.fundSummary }}</p>
      </NCard>

      <NCard title="诊疗记录（演示）" class="trace-h5__card" size="small">
        <ul v-if="cow.treatmentLines.length" class="trace-h5__list">
          <li v-for="(line, i) in cow.treatmentLines" :key="i">{{ line }}</li>
        </ul>
        <p v-else class="trace-h5__muted">暂无记录</p>
      </NCard>

      <NCard class="trace-h5__card" size="small">
        <template #header>
          <NSpace align="center" :size="8">
            <NIcon :component="DocumentAttachOutline" />
            <span>附件区（静态图片示意）</span>
          </NSpace>
        </template>
        <div class="trace-h5__attach">
          <div class="trace-h5__fake-img">示意图 A</div>
          <div class="trace-h5__fake-img">示意图 B</div>
        </div>
        <p v-if="cow.attachNote" class="trace-h5__muted">{{ cow.attachNote }}</p>
      </NCard>

      <NDivider />
      <NButton block @click="router.push(`/trace/public/${code}`)">返回公开溯源页</NButton>
    </template>
  </div>
</template>

<style scoped>
.trace-h5 {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 12px 12px 32px;
  box-sizing: border-box;
}
.trace-h5__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.trace-h5__title {
  font-weight: 600;
  font-size: 16px;
}
.trace-h5__empty {
  text-align: center;
  padding: 48px;
  color: #666;
}
.trace-h5__banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #e6fffb;
  border: 1px solid #87e8de;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 12px;
  color: #006d75;
}
.trace-h5__card {
  margin-bottom: 12px;
  border-radius: 12px;
}
.trace-h5__kv {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid #f0f0f0;
}
.trace-h5__kv .k {
  color: #888;
}
.trace-h5__kv .v {
  color: #333;
  text-align: right;
}
.mono {
  font-family: ui-monospace, monospace;
  font-size: 12px;
}
.trace-h5__archive {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  padding: 10px;
  background: #fffbe6;
  border-radius: 8px;
  font-size: 13px;
}
.trace-h5__para {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #333;
}
.trace-h5__list {
  margin: 0;
  padding-left: 18px;
}
.trace-h5__muted {
  margin: 0;
  font-size: 13px;
  color: #888;
}
.trace-h5__attach {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.trace-h5__fake-img {
  width: 120px;
  height: 90px;
  background: linear-gradient(135deg, #e6e9ef 0%, #d3d8e0 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #666;
  border: 1px dashed #bbb;
}
</style>
