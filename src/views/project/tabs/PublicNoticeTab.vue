<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import QRCode from 'qrcode'
import {
  ElButton,
  ElSpace,
  ElTable,
  ElTableColumn,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElDatePicker,
  ElDialog,
  ElPagination,
  ElUpload,
  ElMessage,
} from 'element-plus'
import { Plus, Refresh, Download } from '@element-plus/icons-vue'
import { useProjectFlowMockStore, type NoticeRow } from '@/stores/project/flowMock'
import { downloadCsv } from '@/utils/exportCsv'

const store = useProjectFlowMockStore()
const { notices } = storeToRefs(store)

const fType = ref('')
const fScope = ref('')
const fStatus = ref('')
const fDate = ref('')

const page = ref(1)
const pageSize = ref(10)

const filtered = computed(() =>
  notices.value.filter((r) => {
    if (fType.value && r.ntype !== fType.value) return false
    if (fScope.value && r.scope !== fScope.value) return false
    if (fStatus.value && r.status !== fStatus.value) return false
    if (fDate.value && r.start !== fDate.value) return false
    return true
  }),
)

const paged = computed(() => {
  const s = (page.value - 1) * pageSize.value
  return filtered.value.slice(s, s + pageSize.value)
})

watch([fType, fScope, fStatus, fDate], () => {
  page.value = 1
})

const pubVisible = ref(false)
const pubForm = ref({
  title: '',
  ntype: '政策公示',
  scope: '全县',
  content: '',
  range: [] as string[],
})

async function submitPub() {
  if (!pubForm.value.title.trim() || !pubForm.value.content.trim()) {
    ElMessage.warning('请填写标题与内容')
    return
  }
  const today = new Date().toISOString().slice(0, 10)
  const range = pubForm.value.range
  const start = range.length === 2 && range[0] ? range[0] : today
  const end = range.length === 2 && range[1] ? range[1] : today
  const id = store.addNotice({
    title: pubForm.value.title,
    ntype: pubForm.value.ntype,
    scope: pubForm.value.scope,
    start,
    end,
    status: '公示中',
    objectionCount: 0,
  })
  const last = notices.value.find((n) => n.id === id)
  if (last) {
    const url = `${window.location.origin}/dashboard`
    last.qrDataUrl = await QRCode.toDataURL(url, { width: 180, margin: 1 })
  }
  ElMessage.success('已发布并生成公示二维码')
  pubVisible.value = false
}

const objectionVisible = ref(false)
const objNotice = ref<NoticeRow | null>(null)
const objForm = ref({ name: '', phone: '', content: '' })

function openObjection(row: NoticeRow) {
  objNotice.value = row
  objForm.value = { name: '', phone: '', content: '' }
  objectionVisible.value = true
}

function submitObjection() {
  if (!objNotice.value) return
  store.updateNotice(objNotice.value.id, {
    objectionCount: objNotice.value.objectionCount + 1,
  })
  ElMessage.success('异议已提交')
  objectionVisible.value = false
}

const disposeVisible = ref(false)
const disposeRow = ref<NoticeRow | null>(null)
const disposeForm = ref({
  person: '县级管理员',
  deadline: '',
  opinion: '',
  feedback: '',
})

function openDispose(row: NoticeRow) {
  disposeRow.value = row
  disposeForm.value = { person: '县级管理员', deadline: '', opinion: '', feedback: '' }
  disposeVisible.value = true
}

function submitDispose() {
  if (!disposeRow.value) return
  store.updateNotice(disposeRow.value.id, { status: '已归档' })
  ElMessage.success('处置完成，公示已归档')
  disposeVisible.value = false
}

function exportNotice() {
  downloadCsv(
    '公示台账',
    ['标题', '类型', '范围', '开始', '结束', '状态', '异议数'],
    filtered.value.map((r) => [r.title, r.ntype, r.scope, r.start, r.end, r.status, r.objectionCount]),
  )
}
</script>

<template>
  <div class="tab-pane-inner">
    <ElSpace wrap class="toolbar">
      <ElButton type="primary" :icon="Plus" @click="pubVisible = true">发布公示</ElButton>
      <ElButton :icon="Refresh" @click="() => ElMessage.success('已刷新')">刷新</ElButton>
      <ElButton :icon="Download" @click="exportNotice">导出公示材料</ElButton>
    </ElSpace>

    <ElForm :inline="true" class="filters">
      <ElFormItem label="公示类型">
        <ElSelect v-model="fType" clearable style="width: 130px">
          <ElOption label="政策" value="政策公示" />
          <ElOption label="资格" value="资格公示" />
          <ElOption label="验收" value="验收公示" />
          <ElOption label="兑付" value="兑付公示" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="公示范围">
        <ElSelect v-model="fScope" clearable style="width: 110px">
          <ElOption label="全县" value="全县" />
          <ElOption label="乡镇" value="乡镇" />
          <ElOption label="村级" value="村级" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="公示状态">
        <ElSelect v-model="fStatus" clearable style="width: 110px">
          <ElOption label="公示中" value="公示中" />
          <ElOption label="已归档" value="已归档" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="公示日期">
        <ElDatePicker v-model="fDate" type="date" value-format="YYYY-MM-DD" clearable />
      </ElFormItem>
    </ElForm>

    <ElTable :data="paged" border stripe>
      <ElTableColumn prop="title" label="公示标题" min-width="180" show-overflow-tooltip />
      <ElTableColumn prop="ntype" label="公示类型" width="100" />
      <ElTableColumn prop="scope" label="公示范围" width="88" />
      <ElTableColumn label="起止时间" width="200">
        <template #default="{ row }">{{ row.start }} ~ {{ row.end }}</template>
      </ElTableColumn>
      <ElTableColumn prop="status" label="状态" width="88" />
      <ElTableColumn prop="objectionCount" label="异议数量" width="88" />
      <ElTableColumn label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="openObjection(row)">提交异议</ElButton>
          <ElButton link @click="openDispose(row)">异议处置</ElButton>
          <div v-if="row.qrDataUrl" class="qr-thumb">
            <img :src="row.qrDataUrl" width="48" height="48" alt="qr" />
            <a :href="row.qrDataUrl" :download="`notice-${row.id}.png`">下载</a>
          </div>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElPagination
      v-model:current-page="page"
      v-model:page-size="pageSize"
      :total="filtered.length"
      layout="total, sizes, prev, pager, next"
      class="pager"
    />

    <ElDialog v-model="pubVisible" title="发布公示" width="560px">
      <ElForm label-width="100px">
        <ElFormItem label="公示标题">
          <ElInput v-model="pubForm.title" />
        </ElFormItem>
        <ElFormItem label="公示类型">
          <ElSelect v-model="pubForm.ntype" style="width: 100%">
            <ElOption label="政策公示" value="政策公示" />
            <ElOption label="资格公示" value="资格公示" />
            <ElOption label="验收公示" value="验收公示" />
            <ElOption label="兑付公示" value="兑付公示" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="公示范围">
          <ElSelect v-model="pubForm.scope" style="width: 100%">
            <ElOption label="全县" value="全县" />
            <ElOption label="乡镇" value="乡镇" />
            <ElOption label="村级" value="村级" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="公示内容">
          <ElInput v-model="pubForm.content" type="textarea" :rows="5" placeholder="富文本：纯文本" />
        </ElFormItem>
        <ElFormItem label="起止时间">
          <ElDatePicker
            v-model="pubForm.range"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 100%"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="pubVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitPub">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="objectionVisible" title="提交异议" width="440px">
      <ElForm label-width="100px">
        <ElFormItem label="异议人">
          <ElInput v-model="objForm.name" />
        </ElFormItem>
        <ElFormItem label="联系方式">
          <ElInput v-model="objForm.phone" />
        </ElFormItem>
        <ElFormItem label="异议内容">
          <ElInput v-model="objForm.content" type="textarea" :rows="3" />
        </ElFormItem>
        <ElFormItem label="附件">
          <ElUpload :auto-upload="false"><ElButton size="small">可选上传</ElButton></ElUpload>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="objectionVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitObjection">提交</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="disposeVisible" title="异议处置" width="480px">
      <ElForm label-width="110px">
        <ElFormItem label="处置责任人">
          <ElSelect v-model="disposeForm.person" style="width: 100%">
            <ElOption label="县级管理员" value="县级管理员" />
            <ElOption label="乡镇管理员" value="乡镇管理员" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="处置时限">
          <ElDatePicker v-model="disposeForm.deadline" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </ElFormItem>
        <ElFormItem label="处置意见">
          <ElInput v-model="disposeForm.opinion" type="textarea" :rows="2" />
        </ElFormItem>
        <ElFormItem label="处置附件">
          <ElUpload :auto-upload="false"><ElButton size="small">上传</ElButton></ElUpload>
        </ElFormItem>
        <ElFormItem label="反馈结果">
          <ElInput v-model="disposeForm.feedback" type="textarea" :rows="2" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="disposeVisible = false">取消</ElButton>
        <ElButton type="primary" @click="submitDispose">提交</ElButton>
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
.qr-thumb {
  margin-top: 4px;
  font-size: 12px;
}
</style>
