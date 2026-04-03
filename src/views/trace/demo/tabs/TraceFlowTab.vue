<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { NCard, NSpace, NButton, NIcon, NTag, NRadioGroup, NRadio, NDivider } from 'naive-ui'
import { QrCodeOutline, EyeOutline, LockClosedOutline } from '@vicons/ionicons5'
import { listDemoTraceCows, type TraceCowFull } from '@/mock/trace/demoHub'

const router = useRouter()
const cows = listDemoTraceCows()
const primaryCow = cows[0]!
const secondaryCow = cows[1]!

/** 演示用：切换「在养 / 淘汰归档」预览文案 */
const demoArchiveMode = ref<'live' | 'archived'>('live')
const previewCow = computed<TraceCowFull>(() => {
  if (demoArchiveMode.value === 'live') return primaryCow
  return {
    ...primaryCow,
    archiveStatus: '淘汰',
    archived: true,
    fundSummary: '淘汰后资金兑付暂停（演示切换）',
  }
})

function openPublic(c: TraceCowFull) {
  router.push(`/trace/public/${c.code}`)
}
function openPrivate(c: TraceCowFull) {
  router.push(`/trace/private/${c.code}`)
}
</script>

<template>
  <div class="trace-flow">
    <NCard title="无门槛扫码（模拟）" size="small" class="block">
      <p class="muted">支持微信 / 支付宝扫码（说明）。在下方点击二维码区域，将跳转至公开溯源 H5，无需登录。</p>
    </NCard>

    <NCard title="溯源档案与分级展示" size="small" class="block">
      <p class="muted">模拟生成 2 个奶牛溯源入口：公开扫码页与权限内页为独立路由，数据与档案演示数据一致（静态）。</p>
      <NDivider />
      <div class="cow-cards">
        <div class="cow-card">
          <div
            class="qr-hit"
            title="点击模拟扫码"
            role="button"
            tabindex="0"
            @click="openPublic(primaryCow)"
            @keyup.enter="openPublic(primaryCow)"
          >
            <NIcon :component="QrCodeOutline" :size="48" color="#1677ff" />
            <span>点击跳转公开溯源</span>
          </div>
          <div class="mono">{{ primaryCow.code }}</div>
          <div>{{ primaryCow.farmer }} · {{ primaryCow.breed }}</div>
          <NSpace style="margin-top: 10px">
            <NButton text type="primary" @click="openPublic(primaryCow)">
              <template #icon>
                <NIcon :component="EyeOutline" />
              </template>
              公开溯源
            </NButton>
            <NButton text type="primary" @click="openPrivate(primaryCow)">
              <template #icon>
                <NIcon :component="LockClosedOutline" />
              </template>
              权限内溯源
            </NButton>
          </NSpace>
        </div>

        <div class="cow-card">
          <div
            class="qr-hit"
            title="点击模拟扫码"
            role="button"
            tabindex="0"
            @click="openPublic(secondaryCow)"
            @keyup.enter="openPublic(secondaryCow)"
          >
            <NIcon :component="QrCodeOutline" :size="48" color="#1677ff" />
            <span>点击跳转公开溯源</span>
          </div>
          <div class="mono">{{ secondaryCow.code }}</div>
          <div>{{ secondaryCow.farmer }} · 已{{ secondaryCow.archiveStatus }}</div>
          <NSpace style="margin-top: 10px">
            <NButton text type="primary" @click="openPublic(secondaryCow)">公开溯源</NButton>
            <NButton text type="primary" @click="openPrivate(secondaryCow)">权限内溯源</NButton>
          </NSpace>
          <NTag v-if="secondaryCow.archived" type="warning" size="small" style="margin-top: 8px">档案归档</NTag>
        </div>
      </div>
    </NCard>

    <NCard title="档案归档状态切换（演示）" size="small" class="block">
      <p class="muted">模拟奶牛淘汰/死亡后的展示：切换后下方预览带「档案归档」说明，溯源页仍可查历史数据。</p>
      <NRadioGroup v-model:value="demoArchiveMode" name="arch" style="margin: 12px 0">
        <NSpace>
          <NRadio value="live">在养</NRadio>
          <NRadio value="archived">淘汰归档（演示）</NRadio>
        </NSpace>
      </NRadioGroup>
      <div class="preview">
        <NTag v-if="previewCow.archived" type="warning" size="small">档案归档</NTag>
        <span class="preview-text">耳标 {{ previewCow.code }} · {{ previewCow.archiveStatus }} · {{ previewCow.fundSummary }}</span>
      </div>
      <p class="muted tight">不可删除、不可篡改（演示标注）。</p>
    </NCard>
  </div>
</template>

<style scoped>
.trace-flow {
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
  margin: 0;
  line-height: 1.5;
}
.muted.tight {
  margin-top: 8px;
}
.cow-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}
.cow-card {
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  background: #fafafa;
  font-size: 13px;
}
.qr-hit {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  margin-bottom: 10px;
  background: #fff;
  border: 2px dashed #91caff;
  border-radius: 10px;
  cursor: pointer;
  color: #1677ff;
  font-size: 13px;
}
.qr-hit:hover {
  border-color: #1677ff;
  background: #e6f4ff;
}
.mono {
  font-family: ui-monospace, monospace;
  font-size: 12px;
  word-break: break-all;
  margin-bottom: 4px;
}
.preview {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fffbe6;
  border-radius: 8px;
  font-size: 13px;
}
.preview-text {
  color: #614700;
}
</style>
