<script setup lang="ts">
import { h, ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  NCard,
  NDataTable,
  NButton,
  NInput,
  NSpace,
  NIcon,
  NModal,
  NForm,
  NFormItem,
  NSelect,
  NDatePicker,
  NInputNumber,
  NTabs,
  NTabPane,
  NDrawer,
  NDrawerContent,
  NTag,
  NAlert,
  NStatistic,
  NGrid,
  NGi,
  NDivider,
  NRadioGroup,
  NRadio,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { SearchOutline, AddOutline, TrashOutline, GitBranchOutline, WarningOutline } from '@vicons/ionicons5'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBreedingCastrationStore } from '@/stores/breeding/castration'
import { useFrontendPagination } from '@/composables/useFrontendPagination'
import type { CastrationRow, OfficerPerformanceMock } from '@/mock/breeding/castration'
import { registeredOfficers } from '@/mock/breeding/castration'

const farmerStore = useBaseFarmerStore()
const castrationStore = useBreedingCastrationStore()
const { farmers } = storeToRefs(farmerStore)
const { rows, alerts, officerPerformance, stats } = storeToRefs(castrationStore)

const dialog = useDialog()
const message = useMessage()
const keyword = ref('')
const mainTab = ref<'business' | 'performance'>('business')
const demoRole = ref<'village' | 'township' | 'officer'>('village')

const statusLabel: Record<CastrationRow['status'], string> = {
  pending_village: '待村级初审',
  pending_township: '待乡站复审',
  pending_implement: '待实施录入',
  archived: '已归档',
  rejected: '已驳回',
}

const statusType = (s: CastrationRow['status']) => {
  if (s === 'archived') return 'success'
  if (s === 'rejected') return 'error'
  if (s === 'pending_implement') return 'warning'
  return 'info'
}

const filtered = computed(() => {
  const q = keyword.value.trim()
  if (!q) return rows.value
  const lower = q.toLowerCase()
  return rows.value.filter(
    (r) =>
      r.farmerName.includes(q) ||
      r.villageName.includes(q) ||
      r.townshipName.includes(q) ||
      String(r.bullCount).includes(q) ||
      r.officerName.includes(q) ||
      statusLabel[r.status].includes(q) ||
      (r.remark?.includes(q) ?? false),
  )
})

const rowTotal = computed(() => filtered.value.length)
const { pagination, resetPage } = useFrontendPagination(rowTotal)
watch(keyword, () => resetPage())

const farmerOptions = computed(() =>
  farmers.value.map((f) => ({
    label: `${f.headName}（${f.townshipName}·${f.villageName}）`,
    value: f.id,
    farmerName: f.headName,
    villageName: f.villageName,
    townshipName: f.townshipName,
  })),
)

const officerOptions = registeredOfficers.map((n) => ({ label: n, value: n }))

/* —— 申请弹窗 —— */
const applyShow = ref(false)
const applyForm = ref({
  farmerId: null as string | null,
  bullCount: 1,
  ageMonthsAvg: 12,
  expectedDate: null as number | null,
  officerName: null as string | null,
  remark: '',
})

function syncFarmer(id: string | null) {
  const f = farmers.value.find((x) => x.id === id)
  void f
}

function openApply() {
  const first = farmerOptions.value[0]
  applyForm.value = {
    farmerId: first?.value ?? null,
    bullCount: 1,
    ageMonthsAvg: 12,
    expectedDate: Date.now() + 86400000 * 7,
    officerName: officerOptions[0]?.value ?? null,
    remark: '',
  }
  applyShow.value = true
}

function submitApply() {
  if (!applyForm.value.farmerId) {
    message.warning('请选择关联养殖户')
    return
  }
  if (!applyForm.value.expectedDate) {
    message.warning('请选择预计实施时间')
    return
  }
  if (!applyForm.value.officerName) {
    message.warning('请选择责任防疫员')
    return
  }
  const f = farmers.value.find((x) => x.id === applyForm.value.farmerId)
  if (!f) {
    message.warning('养殖户不存在')
    return
  }
  const expectedDate = new Date(applyForm.value.expectedDate).toISOString().slice(0, 10)
  castrationStore.addApplication({
    farmerId: f.id,
    farmerName: f.headName,
    villageName: f.villageName,
    townshipName: f.townshipName,
    bullCount: Number(applyForm.value.bullCount) || 1,
    ageMonthsAvg: Number(applyForm.value.ageMonthsAvg) || 0,
    expectedDate,
    officerName: applyForm.value.officerName,
    remark: applyForm.value.remark.trim() || undefined,
  })
  message.success('已提交去势申请，待村级初审')
  applyShow.value = false
}

/* —— 流程抽屉 —— */
const drawerShow = ref(false)
const activeRow = ref<CastrationRow | null>(null)
const auditOpinion = ref('')
const auditAttach = ref('')
const rejectReason = ref('')
const passOrReject = ref<'pass' | 'reject'>('pass')

const implForm = ref({
  actualDate: null as number | null,
  method: '血去势',
  detail: '',
  photoBeforeNote: '',
  photoAfterNote: '',
  signDocNote: '',
  implementOfficerName: null as string | null,
})

watch(drawerShow, (v) => {
  if (!v) {
    activeRow.value = null
    auditOpinion.value = ''
    auditAttach.value = ''
    rejectReason.value = ''
    passOrReject.value = 'pass'
    implForm.value = {
      actualDate: Date.now(),
      method: '血去势',
      detail: '',
      photoBeforeNote: '',
      photoAfterNote: '',
      signDocNote: '',
      implementOfficerName: officerOptions[0]?.value ?? null,
    }
  }
})

function openFlow(row: CastrationRow) {
  activeRow.value = row
  implForm.value.implementOfficerName = officerOptions[0]?.value ?? null
  implForm.value.actualDate = Date.now()
  drawerShow.value = true
}

function refreshActive() {
  if (!activeRow.value) return
  const n = rows.value.find((r) => r.id === activeRow.value!.id)
  if (n) activeRow.value = n
}

function canAudit(): boolean {
  const row = activeRow.value
  if (!row || row.status === 'archived') return false
  if (row.status === 'pending_village' && demoRole.value === 'village') return true
  if (row.status === 'pending_township' && demoRole.value === 'township') return true
  return false
}

function canImplement(): boolean {
  const row = activeRow.value
  return !!(row && row.status === 'pending_implement' && demoRole.value === 'officer')
}

function submitAudit() {
  const row = activeRow.value
  if (!row || !canAudit()) return
  if (!auditOpinion.value.trim() || !auditAttach.value.trim()) {
    message.warning('请填写审核意见与材料说明')
    return
  }
  if (passOrReject.value === 'reject' && !rejectReason.value.trim()) {
    message.warning('驳回须填写原因')
    return
  }
  const id = row.id
  const o = auditOpinion.value.trim()
  const a = auditAttach.value.trim()
  const rr = rejectReason.value.trim()
  let ok = false
  if (row.status === 'pending_village') {
    ok =
      passOrReject.value === 'pass'
        ? castrationStore.villagePass(id, o, a)
        : castrationStore.villageReject(id, o, a, rr)
  } else if (row.status === 'pending_township') {
    ok =
      passOrReject.value === 'pass'
        ? castrationStore.townshipPass(id, o, a)
        : castrationStore.townshipReject(id, o, a, rr)
  }
  if (ok) {
    message.success(passOrReject.value === 'pass' ? '审核通过' : '已驳回')
    refreshActive()
    auditOpinion.value = ''
    auditAttach.value = ''
    rejectReason.value = ''
  } else message.warning('状态与角色不匹配')
}

function submitImpl() {
  const row = activeRow.value
  if (!row || !canImplement()) return
  if (!implForm.value.actualDate || !implForm.value.implementOfficerName) {
    message.warning('请填写实施日期并选择备案防疫员')
    return
  }
  if (
    !implForm.value.detail.trim() ||
    !implForm.value.photoBeforeNote.trim() ||
    !implForm.value.photoAfterNote.trim() ||
    !implForm.value.signDocNote.trim()
  ) {
    message.warning('请填写实施详情及照片、签字材料说明')
    return
  }
  if (!registeredOfficers.includes(implForm.value.implementOfficerName)) {
    message.warning('实施人须为备案防疫员')
    return
  }
  const actualDate = new Date(implForm.value.actualDate).toISOString().slice(0, 10)
  if (
    castrationStore.submitImplementation(row.id, {
      actualDate,
      method: implForm.value.method.trim(),
      detail: implForm.value.detail.trim(),
      photoBeforeNote: implForm.value.photoBeforeNote.trim(),
      photoAfterNote: implForm.value.photoAfterNote.trim(),
      signDocNote: implForm.value.signDocNote.trim(),
      implementOfficerName: implForm.value.implementOfficerName,
    })
  ) {
    message.success('实施已录入并归档')
    refreshActive()
  }
}

function resubmitApp() {
  const row = activeRow.value
  if (!row || row.status !== 'rejected') return
  if (castrationStore.resubmit(row.id)) {
    message.success('已重新提交村级初审')
    refreshActive()
  }
}

function confirmDelete(row: CastrationRow) {
  if (row.status === 'archived') {
    message.warning('已归档不可删除')
    return
  }
  dialog.warning({
    title: '确认删除',
    content: `确定删除该条去势申请/流程？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: () => {
      castrationStore.remove(row.id)
      message.success('已删除')
    },
  })
}

function triggerAlert(kind: 'death' | 'disease') {
  castrationStore.triggerDemoAlert(kind)
  message.warning('已生成模拟预警，请查看页面上方提示')
}

const columns = computed((): DataTableColumns<CastrationRow> => [
  { title: '养殖户', key: 'farmerName', width: 100, ellipsis: { tooltip: true } },
  { title: '乡镇', key: 'townshipName', width: 100, ellipsis: { tooltip: true } },
  { title: '村', key: 'villageName', width: 100, ellipsis: { tooltip: true } },
  { title: '公牛数', key: 'bullCount', width: 72, align: 'center' },
  { title: '均月龄', key: 'ageMonthsAvg', width: 72, align: 'center' },
  { title: '预计实施', key: 'expectedDate', width: 110 },
  { title: '责任防疫员', key: 'officerName', width: 100, ellipsis: { tooltip: true } },
  {
    title: '状态',
    key: 'status',
    width: 120,
    render(row) {
      return h(
        NTag,
        { size: 'small', type: statusType(row.status), bordered: false },
        { default: () => statusLabel[row.status] },
      )
    },
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render(row) {
      return h(
        NSpace,
        { size: 10, align: 'center', wrap: false },
        {
          default: () => [
            h(
              NButton,
              {
                text: true,
                type: 'info',
                size: 'small',
                onClick: () => openFlow(row),
              },
              {
                default: () => '流程',
                icon: () => h(NIcon, null, { default: () => h(GitBranchOutline) }),
              },
            ),
            row.status !== 'archived'
              ? h(
                  NButton,
                  {
                    text: true,
                    size: 'small',
                    onClick: () => confirmDelete(row),
                  },
                  {
                    default: () => '删除',
                    icon: () => h(NIcon, null, { default: () => h(TrashOutline) }),
                  },
                )
              : null,
          ].filter(Boolean),
        },
      )
    },
  },
])

const perfColumns: DataTableColumns<OfficerPerformanceMock> = [
  { title: '备案防疫员', key: 'officerName', width: 120 },
  { title: '指派任务数', key: 'tasksAssigned', width: 110, align: 'center' },
  { title: '已完成', key: 'tasksCompleted', width: 88, align: 'center' },
  {
    title: '完成率',
    key: 'cr',
    width: 88,
    align: 'center',
    render(row) {
      const p = row.tasksAssigned ? Math.round((row.tasksCompleted / row.tasksAssigned) * 100) : 0
      return `${p}%`
    },
  },
  {
    title: '合格率(模拟)',
    key: 'passRatePercent',
    width: 110,
    align: 'center',
    render(row) {
      return `${row.passRatePercent}%`
    },
  },
]

function handleSearch() {
  //
}
</script>

<template>
  <NCard class="page-card page-card--fill" title="公牛去势" :bordered="false">
    <template #header-extra>
      <span class="page-card__hint">村级申请 → 村初审 → 乡复审 → 备案防疫员实施归档；绩效与预警为演示数据</span>
    </template>

    <div v-for="a in alerts" :key="a.id" class="cast-alert">
      <NAlert
        type="error"
        closable
        :show-icon="true"
        title="异常预警"
        @close="castrationStore.dismissAlert(a.id)"
      >
        <template #icon>
          <NIcon :component="WarningOutline" />
        </template>
        <div class="cast-alert__title">{{ a.title }}</div>
        <div>{{ a.detail }}（{{ a.villageName }}）</div>
        <div class="cast-alert__sub">
          已模拟推送至：{{ a.notifyLevels.map((x) => (x === 'township' ? '乡级管理员' : '县级管理员')).join('、') }}
        </div>
        <div class="cast-alert__deadline">
          请在 <strong>{{ a.disposalDeadlineHours }} 小时内</strong> 提交处置报告（演示文案）
        </div>
      </NAlert>
    </div>

    <NGrid v-if="mainTab === 'business'" :cols="4" :x-gap="16" :y-gap="12" responsive="screen" class="cast-kpi">
      <NGi>
        <NStatistic label="累计申请" :value="stats.total" />
      </NGi>
      <NGi>
        <NStatistic label="已归档" :value="stats.archived" />
      </NGi>
      <NGi>
        <NStatistic label="任务完成率(归档/申请)" :value="`${stats.completionRate}%`" />
      </NGi>
      <NGi>
        <NSpace>
          <NButton size="small" @click="triggerAlert('death')">模拟牛只死亡</NButton>
          <NButton size="small" type="warning" @click="triggerAlert('disease')">模拟疫病</NButton>
        </NSpace>
      </NGi>
    </NGrid>

    <NTabs v-model:value="mainTab" type="line" class="cast-tabs">
      <NTabPane name="business" tab="去势业务">
        <div class="base-page base-page--table">
          <div class="base-page__toolbar">
            <NSelect
              v-model:value="demoRole"
              :options="[
                { label: '演示：村级', value: 'village' },
                { label: '演示：乡畜牧站', value: 'township' },
                { label: '演示：备案防疫员', value: 'officer' },
              ]"
              style="width: 11rem"
            />
            <NInput
              v-model:value="keyword"
              clearable
              placeholder="养殖户、村、防疫员、状态"
              style="width: 16rem"
              @keyup.enter="handleSearch"
            />
            <NButton type="primary" @click="handleSearch">
              <template #icon>
                <SearchOutline />
              </template>
              搜索
            </NButton>
            <NButton type="primary" @click="openApply">
              <template #icon>
                <AddOutline />
              </template>
              提交申请
            </NButton>
          </div>

          <div class="page-table-wrap">
            <NDataTable
              class="base-table"
              :columns="columns"
              :data="filtered"
              :row-key="(row) => row.id"
              :bordered="false"
              :single-line="false"
              :scroll-x="1180"
              :pagination="pagination"
              pagination-behavior-on-filter="first"
            />
          </div>
        </div>
      </NTabPane>

      <NTabPane name="performance" tab="防疫员绩效（模拟）">
        <p class="cast-perf-tip">
          以下为演示用静态统计，用于展示绩效考核与补贴依据形态；与当前业务表无自动汇总关联。
        </p>
        <NDataTable
          class="base-table"
          :columns="perfColumns"
          :data="officerPerformance"
          :row-key="(row) => row.officerName"
          :bordered="false"
          :pagination="false"
        />
      </NTabPane>
    </NTabs>

    <NModal v-model:show="applyShow" preset="card" title="去势申请（村级/防疫员）" style="width: 30rem">
      <NForm label-placement="left" label-width="112">
        <NFormItem label="关联养殖户">
          <NSelect
            v-model:value="applyForm.farmerId"
            filterable
            placeholder="选择农户档案"
            :options="farmerOptions"
            value-field="value"
            label-field="label"
            @update:value="syncFarmer"
          />
        </NFormItem>
        <NFormItem label="公牛数量">
          <NInputNumber v-model:value="applyForm.bullCount" :min="1" :max="99" style="width: 100%" />
        </NFormItem>
        <NFormItem label="平均月龄">
          <NInputNumber v-model:value="applyForm.ageMonthsAvg" :min="1" :max="120" style="width: 100%" />
        </NFormItem>
        <NFormItem label="预计实施时间">
          <NDatePicker v-model:value="applyForm.expectedDate" type="date" style="width: 100%" />
        </NFormItem>
        <NFormItem label="责任防疫员">
          <NSelect v-model:value="applyForm.officerName" :options="officerOptions" placeholder="备案名单内选择" />
        </NFormItem>
        <NFormItem label="备注">
          <NInput v-model:value="applyForm.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="applyShow = false">取消</NButton>
          <NButton type="primary" @click="submitApply">提交</NButton>
        </NSpace>
      </template>
    </NModal>

    <NDrawer v-model:show="drawerShow" :width="440" placement="right">
      <NDrawerContent v-if="activeRow" title="去势审核与实施" closable>
        <div class="cast-drawer-meta">
          <div>养殖户：{{ activeRow.farmerName }}</div>
          <div>区划：{{ activeRow.townshipName }} / {{ activeRow.villageName }}</div>
          <div>公牛 {{ activeRow.bullCount }} 头 · 均龄 {{ activeRow.ageMonthsAvg }} 月 · 预计 {{ activeRow.expectedDate }}</div>
          <div>
            状态：
            <NTag size="small" :type="statusType(activeRow.status)">{{ statusLabel[activeRow.status] }}</NTag>
          </div>
          <div v-if="activeRow.rejectReason" class="cast-reject">驳回原因：{{ activeRow.rejectReason }}</div>
        </div>

        <NDivider>审核记录</NDivider>
        <div v-if="activeRow.villageAudit" class="cast-block">
          <strong>村级初审</strong>
          <div>意见：{{ activeRow.villageAudit.opinion }}</div>
          <div>材料：{{ activeRow.villageAudit.attachmentNote }}</div>
        </div>
        <div v-if="activeRow.townshipAudit" class="cast-block">
          <strong>乡站复审</strong>
          <div>意见：{{ activeRow.townshipAudit.opinion }}</div>
          <div>材料：{{ activeRow.townshipAudit.attachmentNote }}</div>
        </div>
        <div v-if="activeRow.implementation" class="cast-block">
          <strong>实施记录</strong>
          <div>日期：{{ activeRow.implementation.actualDate }} · 方式：{{ activeRow.implementation.method }}</div>
          <div>详情：{{ activeRow.implementation.detail }}</div>
          <div>前后照片：{{ activeRow.implementation.photoBeforeNote }} / {{ activeRow.implementation.photoAfterNote }}</div>
          <div>签字确认：{{ activeRow.implementation.signDocNote }}</div>
          <div>实施人：{{ activeRow.implementation.implementOfficerName }}</div>
        </div>

        <NDivider>办理</NDivider>

        <template v-if="activeRow.status === 'archived'">
          <p class="cast-muted">已归档，不可修改。</p>
        </template>

        <template v-else-if="activeRow.status === 'rejected'">
          <NButton type="primary" block @click="resubmitApp">重新提交村级初审</NButton>
        </template>

        <template v-else-if="canImplement()">
          <NForm label-placement="top">
            <NFormItem label="实施日期">
              <NDatePicker v-model:value="implForm.actualDate" type="date" style="width: 100%" />
            </NFormItem>
            <NFormItem label="方式">
              <NInput v-model:value="implForm.method" />
            </NFormItem>
            <NFormItem label="实施详情">
              <NInput v-model:value="implForm.detail" type="textarea" :autosize="{ minRows: 2, maxRows: 5 }" />
            </NFormItem>
            <NFormItem label="去势前照片（说明/文件名）">
              <NInput v-model:value="implForm.photoBeforeNote" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
            </NFormItem>
            <NFormItem label="去势后照片（说明/文件名）">
              <NInput v-model:value="implForm.photoAfterNote" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
            </NFormItem>
            <NFormItem label="签字确认书（说明/文件名）">
              <NInput v-model:value="implForm.signDocNote" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
            </NFormItem>
            <NFormItem label="实施人（备案防疫员）">
              <NSelect v-model:value="implForm.implementOfficerName" :options="officerOptions" />
            </NFormItem>
          </NForm>
          <NButton type="primary" block @click="submitImpl">提交实施并归档</NButton>
        </template>

        <template v-else-if="canAudit()">
          <NRadioGroup v-model:value="passOrReject" style="margin-bottom: 12px">
            <NSpace>
              <NRadio value="pass">通过</NRadio>
              <NRadio value="reject">不通过</NRadio>
            </NSpace>
          </NRadioGroup>
          <NForm label-placement="top">
            <NFormItem label="审核意见">
              <NInput v-model:value="auditOpinion" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
            </NFormItem>
            <NFormItem label="材料说明（签字盖章扫描件等）">
              <NInput v-model:value="auditAttach" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
            </NFormItem>
            <NFormItem v-if="passOrReject === 'reject'" label="驳回原因">
              <NInput v-model:value="rejectReason" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
            </NFormItem>
          </NForm>
          <NButton type="primary" block @click="submitAudit">提交审核</NButton>
        </template>

        <p v-else class="cast-muted">
          请切换左上角角色：村初审 / 乡复审 / 备案防疫员实施，与当前状态对应后再办理。
        </p>
      </NDrawerContent>
    </NDrawer>
  </NCard>
</template>

<style scoped>
.page-card__hint {
  font-size: 0.75rem;
  color: #86909c;
  font-weight: normal;
  max-width: 26rem;
  text-align: right;
}

.cast-alert {
  margin-bottom: 12px;
}

.cast-alert__title {
  font-weight: 600;
}

.cast-alert__sub,
.cast-alert__deadline {
  margin-top: 6px;
  font-size: 0.8125rem;
  color: #606266;
}

.cast-kpi {
  margin-bottom: 12px;
}

.cast-tabs :deep(.n-tab-pane) {
  padding-top: 0.75rem;
}

.base-page {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.base-page__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.cast-perf-tip {
  margin: 0 0 12px;
  font-size: 0.8125rem;
  color: #86909c;
}

.base-table :deep(.n-data-table-th),
.base-table :deep(.n-data-table-td) {
  padding: 0.625rem 0.75rem;
}

.cast-drawer-meta {
  font-size: 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cast-reject {
  color: #d03050;
}

.cast-block {
  background: #fafafc;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 0.8125rem;
  margin-bottom: 8px;
}

.cast-muted {
  color: #86909c;
  font-size: 0.8125rem;
}
</style>
