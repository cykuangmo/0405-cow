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
  ElDatePicker,
  ElDialog,
  ElPagination,
  ElCheckbox,
  ElUpload,
  ElMessage,
  ElMessageBox,
} from 'element-plus'
import { Plus, Refresh, Document } from '@element-plus/icons-vue'
import { useProjectFlowMockStore, type FarmerApply } from '@/stores/project/flowMock'
import { downloadCsv } from '@/utils/exportCsv'

const store = useProjectFlowMockStore()
const { applicationsView, villageQuotaMax } = storeToRefs(store)

const fVillage = ref('')
const fStatus = ref('')
const fDate = ref('')

const page = ref(1)
const pageSize = ref(10)

const filtered = computed(() =>
  applicationsView.value.filter((r) => {
    if (fVillage.value && !r.village.includes(fVillage.value)) return false
    if (fStatus.value && r.status !== fStatus.value) return false
    if (fDate.value && r.applyDate !== fDate.value) return false
    return true
  }),
)

const paged = computed(() => {
  const s = (page.value - 1) * pageSize.value
  return filtered.value.slice(s, s + pageSize.value)
})

watch([fVillage, fStatus, fDate], () => {
  page.value = 1
})

const applyVisible = ref(false)
const applyForm = ref({
  name: '',
  idCard: '',
  village: '红星村',
  introQty: 0,
  cullQty: 0,
  condition: '',
  promise: false,
})

const farmerOpts = [
  { name: '扎西顿珠', idCard: '540102********1234', village: '红星村' },
  { name: '次仁旺姆', idCard: '540102********5678', village: '团结村' },
  { name: '洛桑平措', idCard: '540102********9012', village: '前进村' },
]

function onFarmerPick(name: string) {
  const f = farmerOpts.find((x) => x.name === name)
  if (f) {
    applyForm.value.name = f.name
    applyForm.value.idCard = f.idCard
    applyForm.value.village = f.village
  }
}

function openApply() {
  applyForm.value = {
    name: '',
    idCard: '',
    village: '红星村',
    introQty: 0,
    cullQty: 0,
    condition: '',
    promise: false,
  }
  applyVisible.value = true
}

function submitApply() {
  const total = applyForm.value.introQty + applyForm.value.cullQty
  if (applyForm.value.village === '红星村' && total > villageQuotaMax.value) {
    ElMessageBox.alert(
      `当前申请数量超出本级任务指标上限（上限 ${villageQuotaMax.value}，本次合计 ${total}）。`,
      '超指标拦截',
      { type: 'error' },
    )
    return
  }
  if (!applyForm.value.promise) {
    ElMessage.warning('请勾选自筹资金承诺')
    return
  }
  if (!applyForm.value.name.trim()) {
    ElMessage.warning('请选择或填写农户')
    return
  }
  store.addApplication({
    name: applyForm.value.name,
    idCard: applyForm.value.idCard,
    village: applyForm.value.village,
    introQty: applyForm.value.introQty,
    cullQty: applyForm.value.cullQty,
    applyDate: new Date().toISOString().slice(0, 10),
    status: '待审核',
  })
  ElMessage.success('已提交申请')
  applyVisible.value = false
}

const auditVisible = ref(false)
const auditStep = ref<'village' | 'township' | 'county'>('village')
const auditRow = ref<FarmerApply | null>(null)
const auditForm = ref({ opinion: '', result: '通过' as '通过' | '驳回', rejectReason: '' })

function openAudit(row: FarmerApply, step: typeof auditStep.value) {
  if (row.status === '资格驳回') {
    ElMessage.warning('已驳回记录请重新发起申请')
    return
  }
  if (step === 'village' && row.status !== '待审核') {
    ElMessage.warning('当前状态不可村级初审')
    return
  }
  if (step === 'township' && row.status !== '审核中') {
    ElMessage.warning('当前状态不可乡级复审')
    return
  }
  if (step === 'county' && row.status !== '待县级备案') {
    ElMessage.warning('当前状态不可县级备案')
    return
  }
  auditRow.value = row
  auditStep.value = step
  auditForm.value = { opinion: '', result: '通过', rejectReason: '' }
  auditVisible.value = true
}

function submitAudit() {
  const row = auditRow.value
  if (!row) return
  if (auditForm.value.result === '驳回' && !auditForm.value.rejectReason.trim()) {
    ElMessage.warning('驳回时请填写驳回原因')
    return
  }
  const t = new Date().toLocaleString('zh-CN')
  if (auditStep.value === 'village') {
    if (auditForm.value.result === '驳回') {
      store.updateApplication(row.id, {
        status: '资格驳回',
        flow: [
          { time: t, title: '村级初审', detail: `驳回：${auditForm.value.rejectReason}` },
          ...row.flow,
        ],
      })
      ElMessageBox.alert(auditForm.value.rejectReason, '驳回原因', { type: 'warning' })
    } else {
      store.updateApplication(row.id, {
        status: '审核中',
        flow: [{ time: t, title: '村级初审', detail: '通过' }, ...row.flow],
      })
    }
  } else if (auditStep.value === 'township') {
    if (auditForm.value.result === '驳回') {
      store.updateApplication(row.id, {
        status: '资格驳回',
        flow: [{ time: t, title: '乡级复审', detail: `驳回：${auditForm.value.rejectReason}` }, ...row.flow],
      })
    } else {
      store.updateApplication(row.id, {
        status: '待县级备案',
        flow: [{ time: t, title: '乡级复审', detail: '通过' }, ...row.flow],
      })
    }
  } else {
    if (auditForm.value.result === '驳回') {
      store.updateApplication(row.id, {
        status: '资格驳回',
        flow: [{ time: t, title: '县级备案', detail: `驳回：${auditForm.value.rejectReason}` }, ...row.flow],
      })
    } else {
      store.updateApplication(row.id, {
        status: '资格通过',
        locked: true,
        flow: [{ time: t, title: '县级备案', detail: '资格通过' }, ...row.flow],
      })
    }
  }
  ElMessage.success('已提交审核')
  auditVisible.value = false
}

const flowVisible = ref(false)
const flowRow = ref<FarmerApply | null>(null)

function openFlow(row: FarmerApply) {
  flowRow.value = row
  flowVisible.value = true
}

function exportFlow() {
  if (!flowRow.value) return
  downloadCsv(
    '全流程记录',
    ['时间', '环节', '说明'],
    [...flowRow.value.flow].reverse().map((x) => [x.time, x.title, x.detail]),
  )
}

function exportList() {
  downloadCsv(
    '农户申请',
    ['姓名', '身份证', '村社', '引进', '淘汰', '日期', '资格状态', '锁定'],
    filtered.value.map((r) => [
      r.name,
      r.idCard,
      r.village,
      r.introQty,
      r.cullQty,
      r.applyDate,
      r.status,
      r.locked ? '是' : '否',
    ]),
  )
}
</script>

<template>
  <div class="tab-pane-inner">
    <ElSpace wrap class="toolbar">
      <ElButton type="primary" :icon="Plus" @click="openApply">新增申请</ElButton>
      <ElButton :icon="Refresh" @click="() => ElMessage.success('已刷新')">刷新</ElButton>
      <ElButton :icon="Document" @click="exportList">导出列表</ElButton>
    </ElSpace>

    <ElForm :inline="true" class="filters">
      <ElFormItem label="所属村社">
        <ElInput v-model="fVillage" clearable placeholder="村名" style="width: 120px" />
      </ElFormItem>
      <ElFormItem label="资格状态">
        <ElSelect v-model="fStatus" clearable style="width: 130px">
          <ElOption label="待审核" value="待审核" />
          <ElOption label="审核中" value="审核中" />
          <ElOption label="待县级备案" value="待县级备案" />
          <ElOption label="资格通过" value="资格通过" />
          <ElOption label="资格驳回" value="资格驳回" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="申请日期">
        <ElDatePicker v-model="fDate" type="date" value-format="YYYY-MM-DD" clearable />
      </ElFormItem>
    </ElForm>

    <ElTable :data="paged" border stripe>
      <ElTableColumn prop="name" label="农户姓名" width="100" />
      <ElTableColumn prop="idCard" label="身份证号" width="160" show-overflow-tooltip />
      <ElTableColumn prop="village" label="所属村社" width="100" />
      <ElTableColumn label="拟引进/淘汰" width="120">
        <template #default="{ row }">{{ row.introQty }} / {{ row.cullQty }}</template>
      </ElTableColumn>
      <ElTableColumn prop="applyDate" label="申请日期" width="110" />
      <ElTableColumn prop="status" label="资格状态" width="100" />
      <ElTableColumn label="锁定" width="64">
        <template #default="{ row }">{{ row.locked ? '是' : '否' }}</template>
      </ElTableColumn>
      <ElTableColumn label="操作" width="280" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openFlow(row)">全流程</ElButton>
          <ElButton v-if="row.status === '待审核'" link type="primary" @click="openAudit(row, 'village')">
            初审
          </ElButton>
          <ElButton v-if="row.status === '审核中'" link type="primary" @click="openAudit(row, 'township')">
            复审
          </ElButton>
          <ElButton v-if="row.status === '待县级备案'" link type="primary" @click="openAudit(row, 'county')">
            备案
          </ElButton>
          <ElButton
            v-if="row.status === '资格通过'"
            link
            @click="
              () => {
                store.updateApplication(row.id, { status: '待审核', locked: false })
                ElMessage.success('已重新进入申请流程')
              }
            "
          >
            修改申请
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

    <ElDialog v-model="applyVisible" title="农户申请" width="560px" destroy-on-close>
      <ElForm label-width="120px">
        <ElFormItem label="农户姓名">
          <ElSelect
            v-model="applyForm.name"
            filterable
            allow-create
            default-first-option
            placeholder="下拉或输入"
            style="width: 100%"
            @change="(v: string) => onFarmerPick(v)"
          >
            <ElOption v-for="f in farmerOpts" :key="f.name" :label="f.name" :value="f.name" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="身份证号">
          <ElInput v-model="applyForm.idCard" readonly />
        </ElFormItem>
        <ElFormItem label="所属村社">
          <ElSelect v-model="applyForm.village" style="width: 100%">
            <ElOption label="红星村" value="红星村" />
            <ElOption label="团结村" value="团结村" />
            <ElOption label="前进村" value="前进村" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="拟引进奶牛数量">
          <ElInputNumber v-model="applyForm.introQty" :min="0" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="拟淘汰土杂牛数量">
          <ElInputNumber v-model="applyForm.cullQty" :min="0" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="养殖条件">
          <ElInput v-model="applyForm.condition" type="textarea" :rows="2" />
        </ElFormItem>
        <ElFormItem label="签字申请书">
          <ElUpload :auto-upload="false" :limit="1" list-type="text">
            <ElButton size="small">选择文件</ElButton>
          </ElUpload>
        </ElFormItem>
        <ElFormItem label="相关附件">
          <ElUpload :auto-upload="false" :limit="3" list-type="text">
            <ElButton size="small">选择文件</ElButton>
          </ElUpload>
        </ElFormItem>
        <ElFormItem>
          <ElCheckbox v-model="applyForm.promise">自筹资金承诺</ElCheckbox>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="applyVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitApply">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="auditVisible" title="审核" width="480px">
      <ElForm label-width="100px">
        <ElFormItem label="审核意见">
          <ElInput v-model="auditForm.opinion" type="textarea" :rows="3" />
        </ElFormItem>
        <ElFormItem label="审核附件">
          <ElUpload :auto-upload="false" :limit="1">
            <ElButton size="small">上传</ElButton>
          </ElUpload>
        </ElFormItem>
        <ElFormItem label="审核结果">
          <ElSelect v-model="auditForm.result" style="width: 160px">
            <ElOption label="通过" value="通过" />
            <ElOption label="驳回" value="驳回" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="auditForm.result === '驳回'" label="驳回原因" required>
          <ElInput v-model="auditForm.rejectReason" type="textarea" :rows="2" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="auditVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitAudit">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="flowVisible" title="全流程记录" width="640px">
      <ElButton size="small" class="mb-8" @click="exportFlow">导出记录</ElButton>
      <ElTable v-if="flowRow" :data="[...flowRow.flow].reverse()" border size="small">
        <ElTableColumn prop="time" label="时间" width="168" />
        <ElTableColumn prop="title" label="环节" width="120" />
        <ElTableColumn prop="detail" label="说明" />
      </ElTable>
      <p class="muted">附件预览：申请书.pdf、现场照片.jpg</p>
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
.mb-8 {
  margin-bottom: 8px;
}
.muted {
  font-size: 12px;
  color: #909399;
}
</style>
