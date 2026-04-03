<script setup lang="ts">
import { ref } from 'vue'
import {
  NCard,
  NSpace,
  NButton,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NSelect,
  NDatePicker,
  NDataTable,
  NIcon,
  NTag,
  NDivider,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import {
  SaveOutline,
  SendOutline,
  LinkOutline,
  DocumentTextOutline,
  RemoveCircleOutline,
} from '@vicons/ionicons5'
import {
  DEMO_EARTAG_FULL_CODES,
  EARTAG_ENCODING_RULE,
  demoStockLedger,
} from '@/mock/trace/demoHub'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBaseCowStore } from '@/stores/base/cow'
import { storeToRefs } from 'pinia'

const message = useMessage()
const farmerStore = useBaseFarmerStore()
const cowStore = useBaseCowStore()
const { farmers } = storeToRefs(farmerStore)
const { cows } = storeToRefs(cowStore)

const countyForm = ref({ batch: '', qty: 5000 as number | null, vendor: '', date: null as number | null })
const townshipForm = ref({ batch: '', qty: 800 as number | null, to: '东郊镇畜牧站', date: null as number | null })
const villageForm = ref({ batch: '', qty: 120 as number | null, to: '红星村防疫点', date: null as number | null })

const bindForm = ref({
  farmerId: null as string | null,
  cowId: null as string | null,
})
const reissueForm = ref({ oldTag: DEMO_EARTAG_FULL_CODES[0], reason: '', applicant: '村级防疫员（演示）' })
const reissueStatus = ref<'待审核' | '已通过' | '已驳回'>('待审核')

const farmerOpts = () =>
  farmers.value.slice(0, 8).map((f) => ({ label: `${f.headName} · ${f.villageName}`, value: f.id }))
const cowOpts = () =>
  cows.value.slice(0, 8).map((c) => ({ label: `${c.earTag} · ${c.farmerName}`, value: c.id }))

function toastSubmit(label: string) {
  message.success(`${label}（演示）：已记录，无后端处理。`)
}

function mockDeduct() {
  message.info('库存扣减（演示）：台账数值已静态展示，此处仅提示模拟成功。')
}

const ledgerCols: DataTableColumns<(typeof demoStockLedger)[0]> = [
  { title: '批次/单号', key: 'batch', width: 120 },
  { title: '环节', key: 'level', width: 110 },
  { title: '数量变动', key: 'qty', width: 96 },
  { title: '厂家/说明', key: 'vendor' },
  { title: '日期', key: 'date', width: 110 },
  { title: '结存（演示）', key: 'balance', width: 100 },
]

function auditReissue(pass: boolean) {
  reissueStatus.value = pass ? '已通过' : '已驳回'
  message.success(pass ? '审核通过（演示）：原耳标已作废示意，历史记录留存。' : '已驳回（演示）')
}
</script>

<template>
  <div class="eartag-demo">
    <NCard title="编码规则与模拟耳标" size="small" class="block">
      <p class="muted">{{ EARTAG_ENCODING_RULE }}</p>
      <NDivider />
      <div class="qr-grid">
        <div v-for="code in DEMO_EARTAG_FULL_CODES" :key="code" class="qr-item">
          <div class="qr-placeholder" aria-hidden="true">
            <span class="qr-placeholder__inner">QR</span>
          </div>
          <div class="mono">{{ code }}</div>
          <NTag size="small" :bordered="false" type="info">绑定示意（静态图）</NTag>
        </div>
      </div>
    </NCard>

    <NCard title="县级采购入库（演示）" size="small" class="block">
      <p class="role-tip">仅县级管理员可操作（演示文案，无真实权限校验）</p>
      <NForm label-placement="left" label-width="96">
        <NFormItem label="采购批次">
          <NInput v-model:value="countyForm.batch" placeholder="如 CG-2026-001" />
        </NFormItem>
        <NFormItem label="数量">
          <NInputNumber v-model:value="countyForm.qty" :min="1" style="width: 100%" />
        </NFormItem>
        <NFormItem label="厂家">
          <NInput v-model:value="countyForm.vendor" placeholder="耳标生产厂家" />
        </NFormItem>
        <NFormItem label="录入日期">
          <NDatePicker v-model:value="countyForm.date" type="date" style="width: 100%" />
        </NFormItem>
      </NForm>
      <NButton type="primary" @click="toastSubmit('县级采购入库')">
        <template #icon>
          <NIcon :component="SaveOutline" />
        </template>
        提交入库登记
      </NButton>
    </NCard>

    <NCard title="逐级发放（县 → 乡 → 村）" size="small" class="block">
      <p class="muted">以下为填写、提交样式演示，数据不落地。</p>
      <NForm label-placement="left" label-width="96">
        <NFormItem label="乡镇领用">
          <NInput v-model:value="townshipForm.to" />
        </NFormItem>
        <NFormItem label="数量">
          <NInputNumber v-model:value="townshipForm.qty" :min="1" style="width: 100%" />
        </NFormItem>
        <NFormItem label="日期">
          <NDatePicker v-model:value="townshipForm.date" type="date" style="width: 100%" />
        </NFormItem>
      </NForm>
      <NSpace>
        <NButton type="primary" @click="toastSubmit('乡镇领用发放')">
          <template #icon>
            <NIcon :component="SendOutline" />
          </template>
          乡镇发放提交
        </NButton>
      </NSpace>
      <NDivider />
      <NForm label-placement="left" label-width="96">
        <NFormItem label="村级发放">
          <NInput v-model:value="villageForm.to" />
        </NFormItem>
        <NFormItem label="数量">
          <NInputNumber v-model:value="villageForm.qty" :min="1" style="width: 100%" />
        </NFormItem>
        <NFormItem label="日期">
          <NDatePicker v-model:value="villageForm.date" type="date" style="width: 100%" />
        </NFormItem>
      </NForm>
      <NButton type="primary" @click="toastSubmit('村级发放')">
        <template #icon>
          <NIcon :component="SendOutline" />
        </template>
        村级发放提交
      </NButton>
    </NCard>

    <NCard title="库存台账（静态）" size="small" class="block">
      <NSpace style="margin-bottom: 12px">
        <NButton @click="mockDeduct">
          <template #icon>
            <NIcon :component="RemoveCircleOutline" />
          </template>
          模拟绑定扣减
        </NButton>
      </NSpace>
      <NDataTable :columns="ledgerCols" :data="demoStockLedger" :bordered="false" size="small" />
    </NCard>

    <NCard title="耳标绑定" size="small" class="block">
      <NTag type="warning" size="small" :bordered="false" style="margin-bottom: 12px">绑定后不可随意解绑（业务说明）</NTag>
      <NForm label-placement="left" label-width="100">
        <NFormItem label="养殖户">
          <NSelect v-model:value="bindForm.farmerId" placeholder="下拉模拟数据" :options="farmerOpts()" clearable />
        </NFormItem>
        <NFormItem label="奶牛档案">
          <NSelect v-model:value="bindForm.cowId" placeholder="关联奶牛" :options="cowOpts()" clearable />
        </NFormItem>
      </NForm>
      <NButton type="primary" @click="toastSubmit('耳标绑定')">
        <template #icon>
          <NIcon :component="LinkOutline" />
        </template>
        提交绑定
      </NButton>
    </NCard>

    <NCard title="补发申请与审核（演示）" size="small" class="block">
      <NForm label-placement="left" label-width="100">
        <NFormItem label="原耳标号">
          <NSelect v-model:value="reissueForm.oldTag" :options="DEMO_EARTAG_FULL_CODES.map((c) => ({ label: c, value: c }))" />
        </NFormItem>
        <NFormItem label="补发原因">
          <NInput v-model:value="reissueForm.reason" type="textarea" placeholder="遗失/损坏等" />
        </NFormItem>
        <NFormItem label="申请人">
          <NInput v-model:value="reissueForm.applicant" />
        </NFormItem>
      </NForm>
      <NSpace>
        <NButton type="primary" @click="toastSubmit('补发申请')">
          <template #icon>
            <NIcon :component="DocumentTextOutline" />
          </template>
          提交申请
        </NButton>
      </NSpace>
      <NDivider />
      <p class="muted">乡级审核（演示）</p>
      <NSpace>
        <NButton @click="auditReissue(true)">审核通过</NButton>
        <NButton @click="auditReissue(false)">驳回</NButton>
        <NTag type="default">当前状态：{{ reissueStatus }}</NTag>
      </NSpace>
      <p v-if="reissueStatus === '已通过'" class="muted line-top">
        原耳标已作废、新耳标补发记录已存档（静态效果说明）。
      </p>
    </NCard>
  </div>
</template>

<style scoped>
.eartag-demo {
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
  margin: 0 0 8px;
  line-height: 1.5;
}
.role-tip {
  font-size: 12px;
  color: #1677ff;
  margin: 0 0 12px;
}
.qr-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 16px;
}
.qr-item {
  text-align: center;
  padding: 12px;
  background: #fafafa;
  border-radius: 10px;
  border: 1px solid #f0f0f0;
}
.qr-placeholder {
  width: 96px;
  height: 96px;
  margin: 0 auto 8px;
  background: repeating-linear-gradient(45deg, #eee, #eee 4px, #ddd 4px, #ddd 8px);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.qr-placeholder__inner {
  font-size: 11px;
  color: #666;
}
.mono {
  font-family: ui-monospace, monospace;
  font-size: 11px;
  word-break: break-all;
  margin-bottom: 6px;
}
.line-top {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #eee;
}
</style>
