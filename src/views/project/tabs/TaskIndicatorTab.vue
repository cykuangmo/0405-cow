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
  ElMessage,
  ElMessageBox,
} from 'element-plus'
import { Plus, Upload, Refresh, EditPen, View } from '@element-plus/icons-vue'
import { useProjectFlowMockStore, type TaskIndicator } from '@/stores/project/flowMock'
import { downloadCsv } from '@/utils/exportCsv'

const store = useProjectFlowMockStore()
const { indicatorsView } = storeToRefs(store)

const fYear = ref('')
const fType = ref('')
const fLevel = ref('')
const fRegion = ref('')
const fIssue = ref('')

const page = ref(1)
const pageSize = ref(10)

const filtered = computed(() => {
  return indicatorsView.value.filter((r) => {
    if (fYear.value && r.year !== fYear.value) return false
    if (fType.value && r.type !== fType.value) return false
    if (fLevel.value && r.level !== fLevel.value) return false
    if (fRegion.value && !r.region.includes(fRegion.value)) return false
    if (fIssue.value && r.issueStatus !== fIssue.value) return false
    return true
  })
})

const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

watch([fYear, fType, fLevel, fRegion, fIssue], () => {
  page.value = 1
})

const selection = ref<TaskIndicator[]>([])

function onSelectionChange(s: TaskIndicator[]) {
  selection.value = s
}

const addVisible = ref(false)
const addForm = ref({
  year: '',
  type: '',
  level: '',
  regionCounty: '南木林县',
  regionTown: '',
  regionVillage: '',
  taskHouseholds: 10,
  qtyMin: 0,
  qtyMax: 100,
  deadline: '',
  changeReason: '',
})

function openAdd() {
  addForm.value = {
    year: '2026',
    type: '奶牛引进',
    level: '村级',
    regionCounty: '南木林县',
    regionTown: '东郊镇',
    regionVillage: '红星村',
    taskHouseholds: 10,
    qtyMin: 0,
    qtyMax: 100,
    deadline: '',
    changeReason: '',
  }
  addVisible.value = true
}

function submitAdd() {
  const region = `${addForm.value.regionTown} / ${addForm.value.regionVillage}`
  if (!addForm.value.year || !addForm.value.deadline) {
    ElMessage.warning('请填写年份与完成时限')
    return
  }
  store.addIndicator({
    year: addForm.value.year,
    type: addForm.value.type,
    level: addForm.value.level,
    region,
    taskHouseholds: addForm.value.taskHouseholds,
    qtyMin: addForm.value.qtyMin,
    qtyMax: addForm.value.qtyMax,
    deadline: addForm.value.deadline,
    issueStatus: '未下发',
  })
  ElMessage.success('已新增，状态为未下发')
  addVisible.value = false
}

const batchVisible = ref(false)
const batchTarget = ref('东郊镇')

function openBatch() {
  const sel = selection.value.filter((x) => x.issueStatus === '未下发')
  if (!sel.length) {
    ElMessage.warning('请勾选「未下发」的指标')
    return
  }
  batchVisible.value = true
}

function submitBatch() {
  store.batchIssue(
    selection.value.filter((x) => x.issueStatus === '未下发').map((x) => x.id),
    batchTarget.value,
  )
  ElMessage.success('已批量下发')
  batchVisible.value = false
  selection.value = []
}

const changeVisible = ref(false)
const changeForm = ref({ reason: '', qtyMax: 100 })

function openChange() {
  const sel = selection.value.filter((x) => x.issueStatus === '已下发')
  if (sel.length !== 1) {
    ElMessage.warning('请勾选一条「已下发」指标进行变更')
    return
  }
  changeForm.value = { reason: '', qtyMax: sel[0]!.qtyMax }
  changeVisible.value = true
}

async function submitChange() {
  const sel = selection.value.find((x) => x.issueStatus === '已下发')
  if (!sel) return
  if (!changeForm.value.reason.trim()) {
    ElMessage.warning('请填写变更原因')
    return
  }
  await ElMessageBox.alert('审批通过', '变更审批', { type: 'success' })
  store.changeIndicator(sel.id, { qtyMax: changeForm.value.qtyMax }, changeForm.value.reason)
  ElMessage.success('已变更并留存记录')
  changeVisible.value = false
}

const detailVisible = ref(false)
const detailRow = ref<TaskIndicator | null>(null)

function openDetail(row: TaskIndicator) {
  detailRow.value = row
  detailVisible.value = true
}

function exportExcel() {
  downloadCsv(
    '任务指标',
    ['年份', '类型', '层级', '区域', '任务户数', '下限', '上限', '时限', '状态', '完成', '完成率'],
    filtered.value.map((r) => [
      r.year,
      r.type,
      r.level,
      r.region,
      r.taskHouseholds,
      r.qtyMin,
      r.qtyMax,
      r.deadline,
      r.issueStatus,
      r.doneQty,
      r.qtyMax ? Math.round((r.doneQty / r.qtyMax) * 100) + '%' : '0%',
    ]),
  )
  ElMessage.success('已导出 CSV（可用 Excel 打开）')
}
</script>

<template>
  <div class="tab-pane-inner">
    <ElSpace wrap class="toolbar">
      <ElButton type="primary" :icon="Plus" @click="openAdd">新增指标</ElButton>
      <ElButton type="primary" :icon="Upload" @click="openBatch">批量下发</ElButton>
      <ElButton :icon="EditPen" @click="openChange">变更申请</ElButton>
      <ElButton :icon="Refresh" @click="() => ElMessage.success('已刷新')">刷新</ElButton>
      <ElButton @click="exportExcel">导出 Excel</ElButton>
    </ElSpace>

    <ElForm :inline="true" class="filters">
      <ElFormItem label="指标年份">
        <ElInput v-model="fYear" placeholder="如 2026" clearable style="width: 100px" />
      </ElFormItem>
      <ElFormItem label="指标类型">
        <ElSelect v-model="fType" clearable placeholder="全部" style="width: 140px">
          <ElOption label="奶牛引进" value="奶牛引进" />
          <ElOption label="土杂牛淘汰" value="土杂牛淘汰" />
          <ElOption label="公牛去势" value="公牛去势" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="所属层级">
        <ElSelect v-model="fLevel" clearable placeholder="全部" style="width: 120px">
          <ElOption label="县级" value="县级" />
          <ElOption label="乡镇级" value="乡镇级" />
          <ElOption label="村级" value="村级" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="所属区域">
        <ElInput v-model="fRegion" placeholder="关键字" clearable style="width: 120px" />
      </ElFormItem>
      <ElFormItem label="下发状态">
        <ElSelect v-model="fIssue" clearable placeholder="全部" style="width: 120px">
          <ElOption label="未下发" value="未下发" />
          <ElOption label="已下发" value="已下发" />
          <ElOption label="已变更" value="已变更" />
        </ElSelect>
      </ElFormItem>
    </ElForm>

    <ElTable
      :data="paged"
      border
      stripe
      @selection-change="onSelectionChange"
    >
      <ElTableColumn type="selection" width="44" />
      <ElTableColumn prop="year" label="指标年份" width="88" />
      <ElTableColumn prop="type" label="指标类型" width="110" />
      <ElTableColumn prop="region" label="所属区域" min-width="140" show-overflow-tooltip />
      <ElTableColumn prop="level" label="层级" width="88" />
      <ElTableColumn prop="taskHouseholds" label="任务户数" width="88" />
      <ElTableColumn label="数量上下限" width="120">
        <template #default="{ row }">{{ row.qtyMin }} ~ {{ row.qtyMax }}</template>
      </ElTableColumn>
      <ElTableColumn prop="deadline" label="完成时限" width="110" />
      <ElTableColumn prop="issueStatus" label="下发状态" width="92" />
      <ElTableColumn prop="doneQty" label="完成数量" width="88" />
      <ElTableColumn label="完成率" width="80">
        <template #default="{ row }">
          {{ row.qtyMax ? Math.min(100, Math.round((row.doneQty / row.qtyMax) * 100)) : 0 }}%
        </template>
      </ElTableColumn>
      <ElTableColumn label="操作" width="88" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" :icon="View" @click="openDetail(row)">查看</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElPagination
      v-model:current-page="page"
      v-model:page-size="pageSize"
      :total="filtered.length"
      layout="total, sizes, prev, pager, next"
      :page-sizes="[10, 20, 50]"
      class="pager"
      @size-change="() => (page = 1)"
    />

    <!-- 新增 -->
    <ElDialog v-model="addVisible" title="新增指标" width="520px" destroy-on-close>
      <ElForm label-width="110px">
        <ElFormItem label="指标年份">
          <ElInput v-model="addForm.year" placeholder="如 2026" style="width: 160px" />
        </ElFormItem>
        <ElFormItem label="指标类型">
          <ElSelect v-model="addForm.type" style="width: 100%">
            <ElOption label="奶牛引进" value="奶牛引进" />
            <ElOption label="土杂牛淘汰" value="土杂牛淘汰" />
            <ElOption label="公牛去势" value="公牛去势" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="所属层级">
          <ElSelect v-model="addForm.level" style="width: 100%">
            <ElOption label="县级" value="县级" />
            <ElOption label="乡镇级" value="乡镇级" />
            <ElOption label="村级" value="村级" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="县">
          <ElInput v-model="addForm.regionCounty" />
        </ElFormItem>
        <ElFormItem label="乡镇">
          <ElInput v-model="addForm.regionTown" />
        </ElFormItem>
        <ElFormItem label="村">
          <ElInput v-model="addForm.regionVillage" />
        </ElFormItem>
        <ElFormItem label="任务户数">
          <ElInputNumber v-model="addForm.taskHouseholds" :min="1" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="数量下限">
          <ElInputNumber v-model="addForm.qtyMin" :min="0" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="数量上限">
          <ElInputNumber v-model="addForm.qtyMax" :min="0" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="完成时限">
          <ElDatePicker v-model="addForm.deadline" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="addVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitAdd">提交</ElButton>
      </template>
    </ElDialog>

    <!-- 批量下发 -->
    <ElDialog v-model="batchVisible" title="批量下发" width="400px">
      <ElFormItem label="下发至">
        <ElInput v-model="batchTarget" placeholder="乡镇/村" />
      </ElFormItem>
      <template #footer>
        <ElButton @click="batchVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitBatch">提交</ElButton>
      </template>
    </ElDialog>

    <!-- 变更 -->
    <ElDialog v-model="changeVisible" title="变更申请" width="480px">
      <ElForm label-width="100px">
        <ElFormItem label="数量上限">
          <ElInputNumber v-model="changeForm.qtyMax" :min="0" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="变更原因" required>
          <ElInput v-model="changeForm.reason" type="textarea" :rows="3" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="changeVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitChange">提交</ElButton>
      </template>
    </ElDialog>

    <!-- 详情 -->
    <ElDialog v-model="detailVisible" title="指标详情" width="640px">
      <template v-if="detailRow">
        <p><strong>区域：</strong>{{ detailRow.region }}</p>
        <p><strong>状态：</strong>{{ detailRow.issueStatus }}</p>
        <p><strong>任务户数：</strong>{{ detailRow.taskHouseholds }}</p>
        <ElTable :data="detailRow.changeLogs" border size="small" class="mt-8">
          <ElTableColumn prop="at" label="时间" width="168" />
          <ElTableColumn prop="content" label="变更记录" />
        </ElTable>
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
.mt-8 {
  margin-top: 12px;
}
</style>
