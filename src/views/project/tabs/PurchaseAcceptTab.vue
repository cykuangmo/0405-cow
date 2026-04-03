<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  ElTabs,
  ElTabPane,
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
  ElUpload,
  ElMessage,
} from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { useProjectFlowMockStore, type AcceptRecord } from '@/stores/project/flowMock'
import { downloadCsv } from '@/utils/exportCsv'

const store = useProjectFlowMockStore()
const { batches, entriesView, acceptsView, applicationsView } = storeToRefs(store)

const passedFarmers = computed(() =>
  applicationsView.value.filter((a) => a.status === '资格通过').map((a) => a.name),
)

const batchVisible = ref(false)
const batchForm = ref({
  batchNo: '',
  orgLevel: '县级',
  supplier: '',
  phone: '',
  qty: 10,
  breed: '荷斯坦',
  unitPrice: 18500,
})

const totalAmount = computed(() => Math.round(batchForm.value.qty * batchForm.value.unitPrice * 100) / 100)

function submitBatch() {
  store.addBatch({
    batchNo: batchForm.value.batchNo || `CG-${Date.now()}`,
    orgLevel: batchForm.value.orgLevel,
    supplier: batchForm.value.supplier,
    phone: batchForm.value.phone,
    qty: batchForm.value.qty,
    breed: batchForm.value.breed,
    unitPrice: batchForm.value.unitPrice,
    totalAmount: totalAmount.value,
  })
  ElMessage.success('已新增采购批次')
  batchVisible.value = false
}

const entryVisible = ref(false)
const entryForm = ref({
  batchId: '',
  farmerName: '',
  qty: 1,
  entryDate: '',
})

function openEntry() {
  entryForm.value = {
    batchId: batches.value[0]?.id ?? '',
    farmerName: passedFarmers.value[0] ?? '',
    qty: 1,
    entryDate: new Date().toISOString().slice(0, 10),
  }
  entryVisible.value = true
}

function submitEntry() {
  if (!passedFarmers.value.includes(entryForm.value.farmerName)) {
    ElMessage.warning('仅可选择资格通过农户')
    return
  }
  const id = store.addEntry({
    batchId: entryForm.value.batchId,
    farmerName: entryForm.value.farmerName,
    qty: entryForm.value.qty,
    entryDate: entryForm.value.entryDate,
    acceptStatus: '待初验',
    cowArchiveOk: false,
  })
  store.addAcceptRow({
    entryId: id,
    farmerName: entryForm.value.farmerName,
    villageLevel: '待验',
    townshipLevel: '—',
    countyLevel: '—',
    result: '待初验',
  })
  ElMessage.success('进场登记已提交')
  entryVisible.value = false
}

const acceptVisible = ref(false)
const acceptRow = ref<AcceptRecord | null>(null)
const acceptLevel = ref<'村' | '乡' | '县'>('村')
const acceptForm = ref({
  opinion: '',
  result: '通过' as '通过' | '整改退回' | '不合格驳回',
  fixNote: '',
})

function openAccept(row: AcceptRecord, lv: typeof acceptLevel.value) {
  acceptRow.value = row
  acceptLevel.value = lv
  acceptForm.value = { opinion: '', result: '通过', fixNote: '' }
  acceptVisible.value = true
}

function submitAccept() {
  const row = acceptRow.value
  if (!row) return
  if (acceptForm.value.result === '整改退回' && !acceptForm.value.fixNote.trim()) {
    ElMessage.warning('整改退回请填写整改要求')
    return
  }
  if (acceptLevel.value === '村') {
    if (acceptForm.value.result === '不合格驳回') {
      store.updateEntry(row.entryId, { acceptStatus: '已驳回', cowArchiveOk: false })
      store.updateAccept(row.id, { villageLevel: '驳回', result: '不合格驳回' })
    } else if (acceptForm.value.result === '整改退回') {
      store.updateAccept(row.id, { villageLevel: '整改退回', result: acceptForm.value.fixNote })
    } else {
      store.updateAccept(row.id, { villageLevel: '通过', result: '乡级待验' })
      store.updateEntry(row.entryId, { acceptStatus: '待复验' })
    }
  } else if (acceptLevel.value === '乡') {
    if (acceptForm.value.result !== '通过') {
      store.updateAccept(row.id, { townshipLevel: acceptForm.value.result, result: '退回' })
    } else {
      store.updateAccept(row.id, { townshipLevel: '通过', result: '县级待验' })
      store.updateEntry(row.entryId, { acceptStatus: '待终验' })
    }
  } else {
    if (acceptForm.value.result !== '通过') {
      store.updateAccept(row.id, { countyLevel: acceptForm.value.result, result: '未通过' })
    } else {
      store.updateAccept(row.id, { countyLevel: '通过', result: '验收合格' })
      store.updateEntry(row.entryId, {
        acceptStatus: '验收合格',
        cowArchiveOk: true,
      })
    }
  }
  ElMessage.success('验收已提交')
  acceptVisible.value = false
}

const reportVisible = ref(false)

function exportTables() {
  downloadCsv(
    '采购批次',
    ['批次号', '层级', '供应商', '数量', '品种', '单价', '总额'],
    batches.value.map((b) => [b.batchNo, b.orgLevel, b.supplier, b.qty, b.breed, b.unitPrice, b.totalAmount]),
  )
}
</script>

<template>
  <div class="tab-pane-inner">
    <ElTabs type="card">
      <ElTabPane label="采购批次管理">
        <ElSpace class="mb-8">
          <ElButton type="primary" :icon="Plus" @click="batchVisible = true">新增批次</ElButton>
          <ElButton @click="exportTables">导出批次</ElButton>
        </ElSpace>
        <ElTable :data="batches" border stripe>
          <ElTableColumn prop="batchNo" label="采购批次号" width="130" />
          <ElTableColumn prop="orgLevel" label="组织层级" width="88" />
          <ElTableColumn prop="supplier" label="供应商" min-width="120" />
          <ElTableColumn prop="phone" label="联系方式" width="120" />
          <ElTableColumn prop="qty" label="采购数量" width="88" />
          <ElTableColumn prop="breed" label="品种" width="88" />
          <ElTableColumn prop="unitPrice" label="单价" width="100" />
          <ElTableColumn prop="totalAmount" label="总金额" width="110" />
        </ElTable>
      </ElTabPane>

      <ElTabPane label="进场登记">
        <ElSpace class="mb-8">
          <ElButton type="primary" :icon="Plus" @click="openEntry">新增登记</ElButton>
        </ElSpace>
        <ElTable :data="entriesView" border stripe>
          <ElTableColumn prop="batchId" label="采购批次" width="100" />
          <ElTableColumn prop="farmerName" label="农户" width="100" />
          <ElTableColumn prop="qty" label="进场数量" width="88" />
          <ElTableColumn prop="entryDate" label="进场日期" width="110" />
          <ElTableColumn prop="acceptStatus" label="验收状态" width="100" />
          <ElTableColumn label="档案生效" width="88">
            <template #default="{ row }">{{ row.cowArchiveOk ? '是' : '否' }}</template>
          </ElTableColumn>
        </ElTable>
      </ElTabPane>

      <ElTabPane label="验收管理">
        <ElTable :data="acceptsView" border stripe>
          <ElTableColumn prop="farmerName" label="农户" width="100" />
          <ElTableColumn prop="villageLevel" label="村级初验" width="100" />
          <ElTableColumn prop="townshipLevel" label="乡级复验" width="100" />
          <ElTableColumn prop="countyLevel" label="县级终验" width="100" />
          <ElTableColumn prop="result" label="结果摘要" min-width="120" />
          <ElTableColumn label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openAccept(row, '村')">村级</ElButton>
              <ElButton link type="primary" @click="openAccept(row, '乡')">乡级</ElButton>
              <ElButton link type="primary" @click="openAccept(row, '县')">县级</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
        <ElButton class="mt-8" @click="reportVisible = true">查看验收报告</ElButton>
      </ElTabPane>
    </ElTabs>

    <ElDialog v-model="batchVisible" title="采购批次" width="520px">
      <ElForm label-width="120px">
        <ElFormItem label="采购批次号">
          <ElInput v-model="batchForm.batchNo" placeholder="留空自动生成" />
        </ElFormItem>
        <ElFormItem label="采购组织层级">
          <ElSelect v-model="batchForm.orgLevel" style="width: 100%">
            <ElOption label="县级" value="县级" />
            <ElOption label="乡镇" value="乡镇" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="供应商名称">
          <ElInput v-model="batchForm.supplier" />
        </ElFormItem>
        <ElFormItem label="联系方式">
          <ElInput v-model="batchForm.phone" />
        </ElFormItem>
        <ElFormItem label="采购数量">
          <ElInputNumber v-model="batchForm.qty" :min="1" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="奶牛品种">
          <ElSelect v-model="batchForm.breed" style="width: 100%">
            <ElOption label="荷斯坦" value="荷斯坦" />
            <ElOption label="娟姗" value="娟姗" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="单价">
          <ElInputNumber v-model="batchForm.unitPrice" :min="0" :precision="2" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="总金额（只读）">
          <ElInput :model-value="String(totalAmount)" readonly />
        </ElFormItem>
        <ElFormItem label="检疫证明">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
        <ElFormItem label="采购合同">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="batchVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitBatch">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="entryVisible" title="进场登记" width="480px">
      <ElForm label-width="110px">
        <ElFormItem label="采购批次">
          <ElSelect v-model="entryForm.batchId" style="width: 100%">
            <ElOption v-for="b in batches" :key="b.id" :label="b.batchNo" :value="b.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="农户姓名">
          <ElSelect v-model="entryForm.farmerName" filterable style="width: 100%">
            <ElOption v-for="n in passedFarmers" :key="n" :label="n" :value="n" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="进场数量">
          <ElInputNumber v-model="entryForm.qty" :min="1" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="进场日期">
          <ElDatePicker v-model="entryForm.entryDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="进场照片">
          <ElUpload :auto-upload="false" :limit="5"><ElButton size="small">至少3张</ElButton></ElUpload>
        </ElFormItem>
        <ElFormItem label="检疫证明">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="entryVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitEntry">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="acceptVisible" title="验收" width="480px">
      <ElForm label-width="100px">
        <ElFormItem label="验收意见">
          <ElInput v-model="acceptForm.opinion" type="textarea" :rows="3" />
        </ElFormItem>
        <ElFormItem label="验收附件">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
        <ElFormItem label="验收结果">
          <ElSelect v-model="acceptForm.result" style="width: 180px">
            <ElOption label="通过" value="通过" />
            <ElOption label="整改退回" value="整改退回" />
            <ElOption label="不合格驳回" value="不合格驳回" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="acceptForm.result === '整改退回'" label="整改要求">
          <ElInput v-model="acceptForm.fixNote" type="textarea" :rows="2" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="acceptVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitAccept">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="reportVisible" title="验收报告预览" width="560px">
      <p>验收合格归档。附件：验收单.pdf、检疫证.jpg</p>
      <ElButton type="primary" @click="() => ElMessage.success('已模拟导出 PDF')">导出 PDF</ElButton>
    </ElDialog>
  </div>
</template>

<style scoped>
.mb-8 {
  margin-bottom: 12px;
}
.mt-8 {
  margin-top: 12px;
}
</style>
