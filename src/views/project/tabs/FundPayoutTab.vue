<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  ElButton,
  ElSpace,
  ElTable,
  ElTableColumn,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElSelect,
  ElOption,
  ElDialog,
  ElPagination,
  ElUpload,
  ElMessage,
  ElMessageBox,
} from 'element-plus'
import { Plus, Refresh, Download } from '@element-plus/icons-vue'
import { useProjectFlowMockStore, type PayoutRow } from '@/stores/project/flowMock'
import { downloadCsv } from '@/utils/exportCsv'

const store = useProjectFlowMockStore()
const { payouts, payoutsView, applications, entries, alerts } = storeToRefs(store)

const fName = ref('')
const fRegion = ref('')
const fStatus = ref('')
const fBatch = ref('')

const page = ref(1)
const pageSize = ref(10)

const filtered = computed(() =>
  payoutsView.value.filter((r) => {
    if (fName.value && !r.farmerName.includes(fName.value)) return false
    if (fStatus.value && r.status !== fStatus.value) return false
    if (fBatch.value && !r.batch.includes(fBatch.value)) return false
    if (fRegion.value) return true
    return true
  }),
)

const paged = computed(() => {
  const s = (page.value - 1) * pageSize.value
  return filtered.value.slice(s, s + pageSize.value)
})

watch([fName, fStatus, fBatch, fRegion], () => {
  page.value = 1
})

const payoutFarmers = computed(() => {
  const names = new Set<string>()
  for (const e of entries.value) {
    if (e.acceptStatus === '验收合格') names.add(e.farmerName)
  }
  return [...names]
})

function checkFour(name: string, amount: number) {
  const app = applications.value.find((a) => a.name === name)
  const entry = entries.value.find((e) => e.farmerName === name && e.acceptStatus === '验收合格')
  if (!app || app.status !== '资格通过') {
    ElMessageBox.alert('校验未通过：农户资格未通过备案。', '兑付校验', { type: 'error' })
    return false
  }
  if (!entry) {
    ElMessageBox.alert('校验未通过：验收未合格。', '兑付校验', { type: 'error' })
    return false
  }
  if (amount > 20000) {
    ElMessageBox.alert('兑付金额超预算/补助上限（阈值 20000），已拦截。', '拦截', { type: 'error' })
    return false
  }
  const abnormal = alerts.value.some((a) => a.status === '待处置')
  if (abnormal) {
    ElMessageBox.alert('校验未通过：存在未处置异常预警。', '兑付校验', { type: 'warning' })
    return false
  }
  return true
}

const applyVisible = ref(false)
const applyForm = ref({
  farmerName: '',
  batch: '',
  amount: 0,
  bank: '农行',
  account: '',
})

function openApply() {
  applyForm.value = {
    farmerName: payoutFarmers.value[0] ?? '',
    batch: `DF-${new Date().getFullYear()}-${String(payouts.value.length + 1).padStart(3, '0')}`,
    amount: 16000,
    bank: '农行',
    account: '',
  }
  applyVisible.value = true
}

function submitPayoutApply() {
  if (!checkFour(applyForm.value.farmerName, applyForm.value.amount)) return
  if (!/^\d{10,20}$/.test(applyForm.value.account.replace(/\s/g, ''))) {
    ElMessage.warning('银行账号格式不正确（10-20位数字）')
    return
  }
  store.addPayout({
    farmerName: applyForm.value.farmerName,
    batch: applyForm.value.batch,
    amount: applyForm.value.amount,
    bank: applyForm.value.bank,
    account: applyForm.value.account,
    status: '待村级初审',
    flowNo: '',
    paidAt: '',
  })
  ElMessage.success('兑付申请已提交')
  applyVisible.value = false
}

const auditVisible = ref(false)
const auditRow = ref<PayoutRow | null>(null)
const auditStep = ref(0)
const auditForm = ref({ opinion: '', result: '通过' as '通过' | '驳回', rejectReason: '' })

const steps = ['村级初审', '乡级复审', '县农业审核', '县财政复核'] as const

function openAudit(row: PayoutRow, stepIdx: number) {
  const map: Record<string, number> = {
    待村级初审: 0,
    待乡级复审: 1,
    待县农业审核: 2,
    待县财政复核: 3,
  }
  const cur = map[row.status]
  if (cur !== stepIdx) {
    ElMessage.warning('请按顺序审核')
    return
  }
  auditRow.value = row
  auditStep.value = stepIdx
  auditForm.value = { opinion: '', result: '通过', rejectReason: '' }
  auditVisible.value = true
}

function submitAudit() {
  const row = auditRow.value
  if (!row) return
  if (auditForm.value.result === '驳回' && !auditForm.value.rejectReason.trim()) {
    ElMessage.warning('驳回请填写原因')
    return
  }
  const next = ['待乡级复审', '待县农业审核', '待县财政复核', '待兑付'] as const
  if (auditForm.value.result === '驳回') {
    store.updatePayout(row.id, { status: '已驳回' })
    ElMessageBox.alert(auditForm.value.rejectReason, '驳回原因', { type: 'warning' })
  } else {
    if (auditStep.value < 3) {
      store.updatePayout(row.id, { status: next[auditStep.value]! })
    } else {
      store.updatePayout(row.id, { status: '待兑付' })
    }
  }
  ElMessage.success('已提交')
  auditVisible.value = false
}

const flowVisible = ref(false)
const flowRow = ref<PayoutRow | null>(null)
const flowNoInput = ref('')

function openFlow(row: PayoutRow) {
  flowRow.value = row
  flowNoInput.value = ''
  flowVisible.value = true
}

function submitFlow() {
  const row = flowRow.value
  if (!row || row.status !== '待兑付') return
  store.updatePayout(row.id, {
    status: '已兑付',
    flowNo: flowNoInput.value.trim() || `BK${Date.now()}`,
    paidAt: new Date().toISOString().slice(0, 10),
  })
  ElMessage.success('已录入流水')
  flowVisible.value = false
}

function exportLedger() {
  downloadCsv(
    '兑付台账',
    ['农户', '批次', '金额', '开户行', '账号', '状态', '流水号', '时间'],
    filtered.value.map((r) => [
      r.farmerName,
      r.batch,
      r.amount,
      r.bank,
      r.account,
      r.status,
      r.flowNo,
      r.paidAt,
    ]),
  )
}

</script>

<template>
  <div class="tab-pane-inner">
    <ElSpace wrap class="toolbar">
      <ElButton type="primary" :icon="Plus" @click="openApply">发起兑付申请</ElButton>
      <ElButton :icon="Refresh" @click="() => ElMessage.success('已刷新')">刷新</ElButton>
      <ElButton :icon="Download" @click="exportLedger">导出台账</ElButton>
    </ElSpace>

    <ElForm :inline="true" class="filters">
      <ElFormItem label="农户姓名">
        <ElInput v-model="fName" clearable style="width: 120px" />
      </ElFormItem>
      <ElFormItem label="所属区域">
        <ElInput v-model="fRegion" clearable placeholder="区域" style="width: 100px" />
      </ElFormItem>
      <ElFormItem label="兑付状态">
        <ElSelect v-model="fStatus" clearable style="width: 150px">
          <ElOption label="待村级初审" value="待村级初审" />
          <ElOption label="待乡级复审" value="待乡级复审" />
          <ElOption label="待县农业审核" value="待县农业审核" />
          <ElOption label="待县财政复核" value="待县财政复核" />
          <ElOption label="待兑付" value="待兑付" />
          <ElOption label="已兑付" value="已兑付" />
          <ElOption label="已驳回" value="已驳回" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="兑付批次">
        <ElInput v-model="fBatch" clearable style="width: 120px" />
      </ElFormItem>
    </ElForm>

    <ElTable :data="paged" border stripe>
      <ElTableColumn prop="farmerName" label="农户姓名" width="100" />
      <ElTableColumn prop="batch" label="兑付批次" width="120" />
      <ElTableColumn prop="amount" label="兑付金额" width="100" />
      <ElTableColumn prop="bank" label="开户行" width="80" />
      <ElTableColumn prop="account" label="银行账号" width="140" show-overflow-tooltip />
      <ElTableColumn prop="status" label="兑付状态" width="120" />
      <ElTableColumn prop="flowNo" label="银行流水号" width="130" />
      <ElTableColumn prop="paidAt" label="兑付时间" width="110" />
      <ElTableColumn label="操作" width="260" fixed="right">
        <template #default="{ row }">
          <ElButton
            v-if="row.status === '待村级初审'"
            link
            type="primary"
            @click="openAudit(row, 0)"
          >
            村级审
          </ElButton>
          <ElButton
            v-if="row.status === '待乡级复审'"
            link
            type="primary"
            @click="openAudit(row, 1)"
          >
            乡级审
          </ElButton>
          <ElButton
            v-if="row.status === '待县农业审核'"
            link
            type="primary"
            @click="openAudit(row, 2)"
          >
            农业审
          </ElButton>
          <ElButton
            v-if="row.status === '待县财政复核'"
            link
            type="primary"
            @click="openAudit(row, 3)"
          >
            财政审
          </ElButton>
          <ElButton v-if="row.status === '待兑付'" link type="primary" @click="openFlow(row)">
            录入流水
          </ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElPagination
      v-model:current-page="page"
      v-model:page-size="pageSize"
      :total="filtered.length"
      layout="total, sizes, prev, pager, next"
      :page-sizes="[10, 20]"
      class="pager"
    />

    <ElDialog v-model="applyVisible" title="兑付申请" width="480px">
      <ElForm label-width="100px">
        <ElFormItem label="农户姓名">
          <ElSelect v-model="applyForm.farmerName" filterable style="width: 100%">
            <ElOption v-for="n in payoutFarmers" :key="n" :label="n" :value="n" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="兑付批次">
          <ElInput v-model="applyForm.batch" />
        </ElFormItem>
        <ElFormItem label="兑付金额">
          <ElInputNumber v-model="applyForm.amount" :min="0" :precision="2" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="开户行">
          <ElSelect v-model="applyForm.bank" style="width: 100%">
            <ElOption label="农行" value="农行" />
            <ElOption label="信用社" value="信用社" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="银行账号">
          <ElInput v-model="applyForm.account" placeholder="10-20位数字" />
        </ElFormItem>
      </ElForm>
      <p class="hint">发起前自动校验：资格通过、验收合格、金额未超上限、无异常预警。</p>
      <template #footer>
        <ElButton @click="applyVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitPayoutApply">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="auditVisible" :title="steps[auditStep]" width="460px">
      <ElForm label-width="100px">
        <ElFormItem label="审核意见">
          <ElInput v-model="auditForm.opinion" type="textarea" :rows="2" />
        </ElFormItem>
        <ElFormItem label="审核附件">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
        <ElFormItem label="审核结果">
          <ElSelect v-model="auditForm.result" style="width: 120px">
            <ElOption label="通过" value="通过" />
            <ElOption label="驳回" value="驳回" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="auditForm.result === '驳回'" label="驳回原因">
          <ElInput v-model="auditForm.rejectReason" type="textarea" :rows="2" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="auditVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitAudit">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="flowVisible" title="录入流水与回执" width="440px">
      <ElForm label-width="100px">
        <ElFormItem label="银行流水号">
          <ElInput v-model="flowNoInput" placeholder="可留空自动生成流水号" />
        </ElFormItem>
        <ElFormItem label="转账回执">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="flowVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitFlow">提交</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<style scoped>
.toolbar {
  margin-bottom: 12px;
}
.filters {
  margin-bottom: 12px;
}
.pager {
  margin-top: 12px;
  justify-content: flex-end;
}
.hint {
  font-size: 12px;
  color: #909399;
  margin: 0;
}
</style>
