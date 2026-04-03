<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  NButton,
  NCard,
  NDivider,
  NForm,
  NFormItem,
  NInput,
  NSpace,
  NTag,
  useMessage,
} from 'naive-ui'
import { ArrowBackOutline, ShieldOutline } from '@vicons/ionicons5'
import { NIcon } from 'naive-ui'
import { getTraceCowByCode } from '@/mock/trace/demoHub'

const route = useRoute()
const router = useRouter()
const message = useMessage()

const code = computed(() => String(route.params.code ?? ''))
const cow = computed(() => getTraceCowByCode(code.value))

const reportShow = ref(false)
const reportForm = ref({ content: '', contact: '' })

function submitReport() {
  message.success('提交成功（演示）。已模拟推送至县级管理员，将由专人跟进核实。')
  reportShow.value = false
  reportForm.value = { content: '', contact: '' }
}

function goShortcut(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="trace-h5 trace-h5--public">
    <header class="trace-h5__bar">
      <NButton quaternary circle @click="router.back()">
        <template #icon>
          <NIcon :component="ArrowBackOutline" />
        </template>
      </NButton>
      <span class="trace-h5__title">奶牛溯源（公开扫码 · 演示）</span>
    </header>

    <div v-if="!cow" class="trace-h5__empty">
      <p>未找到该耳标对应的演示数据。</p>
      <NButton type="primary" @click="router.push('/login')">返回</NButton>
    </div>

    <template v-else>
      <NCard class="trace-h5__card" :bordered="false" size="small">
        <div class="trace-h5__hint">
          支持微信 / 支付宝扫码（演示说明）。点击下方二维码区域可在此前入口页再次跳转，此处为公开访问，无需登录。
        </div>
        <div class="trace-h5__hint trace-h5__hint--sub">
          支持离线缓存查看基础信息（演示文案，未实现真实缓存）。网络恢复后将同步最新公开信息（演示提示）。
        </div>
        <NDivider />
        <div class="trace-h5__kv">
          <span class="k">耳标号（16位编码）</span>
          <span class="v mono">{{ cow.code }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">档案耳标</span>
          <span class="v">{{ cow.displayEarTag }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">品种</span>
          <span class="v">{{ cow.breed }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">乡镇 · 村</span>
          <span class="v">{{ cow.township }} · {{ cow.village }}</span>
        </div>
        <div class="trace-h5__kv">
          <span class="k">养殖户</span>
          <span class="v">{{ cow.farmer }}</span>
        </div>
        <div class="trace-h5__kv trace-h5__kv--block">
          <span class="k">免疫信息（公开）</span>
          <ul class="trace-h5__list">
            <li v-for="(line, i) in cow.immunityLines" :key="i">{{ line }}</li>
          </ul>
        </div>
        <div v-if="cow.archived" class="trace-h5__archive">
          <NTag type="warning" size="small">档案归档</NTag>
          <span>牛只已{{ cow.archiveStatus }}，公开信息仍保留历史溯源展示；档案不可删除、不可篡改（演示说明）。</span>
        </div>
      </NCard>

      <NCard title="公众监督" class="trace-h5__card" size="small">
        <template #header-extra>
          <NTag type="error" size="small" :bordered="false">匿名</NTag>
        </template>
        <p class="trace-h5__muted">填写线索后仅前端提示成功，模拟推送县级（无后端）。</p>
        <NButton type="error" secondary block @click="reportShow = true">
          <template #icon>
            <NIcon :component="ShieldOutline" />
          </template>
          监督举报
        </NButton>
      </NCard>

      <div class="trace-h5__actions">
        <NButton block @click="goShortcut(`/trace/private/${code}`)">
          查看权限内全量信息（模拟已登录）
        </NButton>
      </div>

      <div class="trace-h5__footer-btns">
        <p class="trace-h5__muted">快捷操作（仅跳转演示页）</p>
        <NSpace vertical style="width: 100%">
          <NButton block type="primary" @click="goShortcut('/trace/mock/info-update')">
            信息更新
          </NButton>
          <NButton block @click="goShortcut('/trace/mock/immunity')">免疫录入</NButton>
        </NSpace>
      </div>
    </template>

    <NModal
      v-model:show="reportShow"
      preset="card"
      title="匿名举报（演示）"
      style="width: 92%; max-width: 400px"
    >
      <NForm label-placement="top">
        <NFormItem label="线索描述">
          <NInput v-model:value="reportForm.content" type="textarea" placeholder="请填写发现的问题（演示）" :rows="4" />
        </NFormItem>
        <NFormItem label="联系方式（选填）">
          <NInput v-model:value="reportForm.contact" placeholder="手机或微信（演示）" />
        </NFormItem>
      </NForm>
      <NSpace justify="end" style="margin-top: 12px">
        <NButton @click="reportShow = false">取消</NButton>
        <NButton type="primary" @click="submitReport">提交</NButton>
      </NSpace>
    </NModal>
  </div>
</template>

<style scoped>
.trace-h5 {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f7ff 0%, #f5f5f5 40%);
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
  color: #1a1a1a;
}
.trace-h5__empty {
  text-align: center;
  padding: 48px 16px;
  color: #666;
}
.trace-h5__card {
  margin-bottom: 12px;
  border-radius: 12px;
}
.trace-h5__hint {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 8px;
}
.trace-h5__hint--sub {
  color: #888;
}
.trace-h5__kv {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid #f0f0f0;
}
.trace-h5__kv--block {
  flex-direction: column;
  align-items: stretch;
}
.trace-h5__kv .k {
  color: #888;
  flex-shrink: 0;
}
.trace-h5__kv .v {
  color: #333;
  text-align: right;
}
.trace-h5__kv--block .v {
  text-align: left;
}
.mono {
  font-family: ui-monospace, monospace;
  font-size: 12px;
}
.trace-h5__list {
  margin: 8px 0 0;
  padding-left: 18px;
  color: #333;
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
  color: #614700;
}
.trace-h5__muted {
  font-size: 12px;
  color: #888;
  margin: 0 0 10px;
}
.trace-h5__actions {
  margin: 16px 0;
}
.trace-h5__footer-btns {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px dashed #ddd;
}
</style>
