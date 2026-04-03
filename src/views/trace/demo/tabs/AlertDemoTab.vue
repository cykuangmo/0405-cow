<script setup lang="ts">
import { ref } from 'vue'
import {
  NCard,
  NSpace,
  NButton,
  NDataTable,
  NModal,
  NForm,
  NFormItem,
  NInput,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { WarningOutline, DocumentTextOutline, ShieldCheckmarkOutline } from '@vicons/ionicons5'
import { NIcon } from 'naive-ui'
import { demoWorkOrders } from '@/mock/trace/demoHub'

const message = useMessage()
const voidModal = ref(false)
const mismatchLocked = ref(true)
const reportModal = ref(false)
const reportText = ref('')

const orderCols: DataTableColumns<(typeof demoWorkOrders)[0]> = [
  { title: '工单号', key: 'id', width: 100 },
  { title: '类型', key: 'type', width: 110 },
  { title: '层级', key: 'level', width: 80 },
  { title: '阶段', key: 'stage', width: 88 },
  { title: '创建时间', key: 'createdAt', width: 140 },
  { title: '流程节点（留痕）', key: 'nodes', ellipsis: { tooltip: true } },
]

function openVoidAlert() {
  voidModal.value = true
}

function confirmVoidDemo() {
  message.warning('已模拟推送：乡级、县级管理员将在 24 小时内核查（演示文案）。')
}

function toggleLock() {
  mismatchLocked.value = !mismatchLocked.value
  message.info(mismatchLocked.value ? '已切换为：档案锁定、暂停资金兑付（演示）' : '异常已解除，恢复兑付状态（演示）')
}

function submit24hReport() {
  reportModal.value = false
  message.success('24 小时处置报告已提交（演示）。')
}
</script>

<template>
  <div class="alert-demo">
    <NCard title="异常扫码预警（演示）" size="small" class="block">
      <p class="muted">模拟作废耳标、异常扫码场景：弹窗提示 + 推送说明。</p>
      <NButton type="error" secondary @click="openVoidAlert">
        <template #icon>
          <NIcon :component="WarningOutline" />
        </template>
        触发异常扫码预警
      </NButton>
    </NCard>

    <NCard title="信息不一致预警（演示）" size="small" class="block">
      <p class="muted">核验异常时的静态效果：档案锁定、暂停资金兑付；可切换为解除后恢复。</p>
      <div class="lock-box" :class="{ locked: mismatchLocked }">
        <template v-if="mismatchLocked">
          <strong>档案已锁定</strong>
          <p>暂停资金兑付，待核查一致后解除（演示）。</p>
        </template>
        <template v-else>
          <strong>状态正常</strong>
          <p>异常已解除，资金兑付按流程恢复（演示）。</p>
        </template>
      </div>
      <NButton @click="toggleLock">{{ mismatchLocked ? '模拟解除异常' : '重新模拟锁定' }}</NButton>
    </NCard>

    <NCard title="闭环处置工单（静态表）" size="small" class="block">
      <p class="muted">展示预警 → 核查 → 处置 → 归档的全程留痕示意。</p>
      <NDataTable :columns="orderCols" :data="demoWorkOrders" size="small" :bordered="false" />
    </NCard>

    <NCard title="24 小时处置报告（演示）" size="small" class="block">
      <NButton type="primary" @click="reportModal = true">
        <template #icon>
          <NIcon :component="DocumentTextOutline" />
        </template>
        填写处置报告
      </NButton>
    </NCard>

    <NCard title="去势相关异常入口（演示）" size="small" class="block">
      <p class="muted">牛只死亡、疫病等异常触发后，推送乡级、县级并提醒 24 小时内报告（与去势 Tab 联动说明）。</p>
      <NSpace>
        <NButton @click="message.warning('已模拟推送乡级、县级管理员：牛只死亡预警（演示）')">牛只死亡预警</NButton>
        <NButton @click="message.warning('已模拟推送乡级、县级管理员：疫病异常（演示）')">疫病异常预警</NButton>
        <NButton quaternary @click="reportModal = true">
          <template #icon>
            <NIcon :component="ShieldCheckmarkOutline" />
          </template>
          处置报告
        </NButton>
      </NSpace>
    </NCard>

    <NModal
      v-model:show="voidModal"
      preset="dialog"
      title="异常扫码预警（演示）"
      positive-text="已知悉（演示）"
      negative-text="关闭"
      @positive-click="confirmVoidDemo"
    >
      <p>检测到作废耳标或异常扫码行为。</p>
      <p class="warn-line">请在 <strong>24 小时内</strong>完成核查。</p>
      <p class="muted">已模拟推送至乡级、县级管理员（无真实推送）。</p>
    </NModal>

    <NModal
      v-model:show="reportModal"
      preset="card"
      title="24 小时处置报告（演示）"
      style="width: 480px"
    >
      <NForm label-placement="top">
        <NFormItem label="处置说明">
          <NInput v-model:value="reportText" type="textarea" :rows="4" placeholder="核查经过、处置措施（演示）" />
        </NFormItem>
      </NForm>
      <NSpace justify="end">
        <NButton @click="reportModal = false">取消</NButton>
        <NButton type="primary" @click="submit24hReport">提交</NButton>
      </NSpace>
    </NModal>
  </div>
</template>

<style scoped>
.alert-demo {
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
.warn-line {
  color: #d4380d;
  margin: 8px 0;
}
.lock-box {
  padding: 14px 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
}
.lock-box.locked {
  background: #fff2f0;
  border-color: #ffccc7;
}
.lock-box p {
  margin: 8px 0 0;
  font-size: 13px;
  color: #666;
}
</style>
