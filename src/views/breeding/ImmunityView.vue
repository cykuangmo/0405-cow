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
  NTabs,
  NTabPane,
  NTag,
  NInputNumber,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { SearchOutline, AddOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'
import { useBaseCowStore } from '@/stores/base/cow'
import { useBreedingImmunityStore } from '@/stores/breeding/immunity'
import { useBreedingImmunityPlanStore } from '@/stores/breeding/immunityPlan'
import { useFrontendPagination } from '@/composables/useFrontendPagination'
import type { ImmunityRow } from '@/mock/breeding/immunity'
import type { ImmunityPlanRow, ImmunityPlanPeriod } from '@/mock/breeding/immunity-plan'
import { periodLabel } from '@/mock/breeding/immunity-plan'

const cowStore = useBaseCowStore()
const immunityStore = useBreedingImmunityStore()
const planStore = useBreedingImmunityPlanStore()
const { cows } = storeToRefs(cowStore)
const { rows } = storeToRefs(immunityStore)
const { rows: planRows } = storeToRefs(planStore)

const dialog = useDialog()
const message = useMessage()
const keyword = ref('')
const mainTab = ref<'records' | 'plans'>('records')

const filtered = computed(() => {
  const q = keyword.value.trim()
  if (!q) return rows.value
  return rows.value.filter(
    (r) =>
      r.earTag.includes(q) ||
      r.vaccineName.includes(q) ||
      r.batchNo.includes(q) ||
      (r.remark?.includes(q) ?? false) ||
      r.injectDate.includes(q),
  )
})

const rowTotal = computed(() => filtered.value.length)
const { pagination, resetPage } = useFrontendPagination(rowTotal)
watch(keyword, () => resetPage())

const earTagOptions = computed(() =>
  cows.value.map((c) => ({
    label: `${c.earTag}（${c.farmerName}）`,
    value: c.earTag,
  })),
)

const modalShow = ref(false)
const modalMode = ref<'add' | 'edit'>('add')
const editingId = ref<string | null>(null)
const form = ref({
  earTag: null as string | null,
  vaccineName: '',
  batchNo: '',
  injectDate: null as number | null,
  nextDate: null as number | null,
  remark: '',
})

function openAdd() {
  modalMode.value = 'add'
  editingId.value = null
  form.value = {
    earTag: earTagOptions.value[0]?.value ?? null,
    vaccineName: '',
    batchNo: '',
    injectDate: Date.now(),
    nextDate: null,
    remark: '',
  }
  modalShow.value = true
}

function openEdit(row: ImmunityRow) {
  modalMode.value = 'edit'
  editingId.value = row.id
  form.value = {
    earTag: row.earTag,
    vaccineName: row.vaccineName,
    batchNo: row.batchNo,
    injectDate: new Date(row.injectDate).getTime(),
    nextDate: row.nextDate ? new Date(row.nextDate).getTime() : null,
    remark: row.remark ?? '',
  }
  modalShow.value = true
}

function submitModal() {
  if (!form.value.earTag?.trim()) {
    message.warning('请选择耳标号')
    return
  }
  if (!form.value.vaccineName.trim() || !form.value.batchNo.trim()) {
    message.warning('请填写疫苗名称与批号')
    return
  }
  if (!form.value.injectDate) {
    message.warning('请选择免疫日期')
    return
  }
  const injectDate = new Date(form.value.injectDate).toISOString().slice(0, 10)
  const nextDate = form.value.nextDate
    ? new Date(form.value.nextDate).toISOString().slice(0, 10)
    : ''
  const payload = {
    earTag: form.value.earTag.trim(),
    vaccineName: form.value.vaccineName.trim(),
    batchNo: form.value.batchNo.trim(),
    injectDate,
    nextDate,
    remark: form.value.remark.trim() || undefined,
  }
  if (modalMode.value === 'add') {
    immunityStore.add(payload)
    message.success('已新增')
  } else if (editingId.value) {
    immunityStore.update(editingId.value, payload)
    message.success('已保存')
  }
  modalShow.value = false
}

function confirmDelete(row: ImmunityRow) {
  dialog.warning({
    title: '确认删除',
    content: `确定删除该条免疫记录？删除后不可恢复。`,
    positiveText: '确定删除',
    negativeText: '取消',
    onPositiveClick: () => {
      immunityStore.remove(row.id)
      message.success('已删除')
    },
  })
}

const columns = computed((): DataTableColumns<ImmunityRow> => [
  { title: '耳标号', key: 'earTag', width: 140, ellipsis: { tooltip: true } },
  { title: '疫苗', key: 'vaccineName', minWidth: 140, ellipsis: { tooltip: true } },
  { title: '批号', key: 'batchNo', width: 120, ellipsis: { tooltip: true } },
  { title: '免疫日期', key: 'injectDate', width: 120 },
  { title: '下次免疫', key: 'nextDate', width: 120 },
  {
    title: '备注',
    key: 'remark',
    minWidth: 100,
    ellipsis: { tooltip: true },
    render(row) {
      return row.remark ?? '—'
    },
  },
  {
    title: '操作',
    key: 'actions',
    width: 160,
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
                type: 'primary',
                size: 'small',
                onClick: () => openEdit(row),
              },
              {
                default: () => '编辑',
                icon: () => h(NIcon, null, { default: () => h(CreateOutline) }),
              },
            ),
            h(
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
            ),
          ],
        },
      )
    },
  },
])

function handleSearch() {
  //
}

/* —— 免疫计划 —— */
const planKeyword = ref('')
const planDemoRole = ref<'county' | 'view'>('county')

const filteredPlans = computed(() => {
  const q = planKeyword.value.trim()
  if (!q) return planRows.value
  const lower = q.toLowerCase()
  return planRows.value.filter(
    (r) =>
      r.vaccineName.includes(q) ||
      r.targetDesc.includes(q) ||
      r.officerName.includes(q) ||
      String(r.year).includes(q) ||
      r.cycleDesc.toLowerCase().includes(lower),
  )
})

const planTotal = computed(() => filteredPlans.value.length)
const { pagination: planPagination, resetPage: resetPlanPage } = useFrontendPagination(planTotal)
watch(planKeyword, () => resetPlanPage())

function daysUntilEnd(endStr: string): number {
  const end = new Date(endStr)
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  end.setHours(0, 0, 0, 0)
  return Math.ceil((end.getTime() - t.getTime()) / 86400000)
}

function dueTag(row: ImmunityPlanRow) {
  if (!row.issued) return null
  const d = daysUntilEnd(row.planEndDate)
  if (d < 0) {
    return h(NTag, { type: 'error', size: 'small', bordered: false }, { default: () => '已超期' })
  }
  if (d <= 7) {
    return h(NTag, { type: 'warning', size: 'small', bordered: false }, { default: () => `剩 ${d} 天` })
  }
  return h(NTag, { type: 'success', size: 'small', bordered: false }, { default: () => '正常' })
}

const planColumns = computed((): DataTableColumns<ImmunityPlanRow> => [
  { title: '年度', key: 'year', width: 72, align: 'center' },
  {
    title: '周期',
    key: 'period',
    width: 100,
    render(row) {
      return periodLabel[row.period]
    },
  },
  { title: '疫苗', key: 'vaccineName', minWidth: 160, ellipsis: { tooltip: true } },
  { title: '免疫对象', key: 'targetDesc', minWidth: 160, ellipsis: { tooltip: true } },
  { title: '免疫周期', key: 'cycleDesc', minWidth: 140, ellipsis: { tooltip: true } },
  { title: '防疫员', key: 'officerName', width: 120, ellipsis: { tooltip: true } },
  { title: '计划起', key: 'planStartDate', width: 110 },
  { title: '计划止', key: 'planEndDate', width: 110 },
  {
    title: '下发',
    key: 'issued',
    width: 88,
    align: 'center',
    render(row) {
      return row.issued ? '已下发' : '草稿'
    },
  },
  {
    title: '到期提醒',
    key: 'due',
    width: 100,
    render(row) {
      return dueTag(row) ?? '—'
    },
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render(row) {
      if (planDemoRole.value !== 'county') {
        return '—'
      }
      return h(
        NSpace,
        { size: 8, wrap: false },
        {
          default: () => [
            h(
              NButton,
              {
                text: true,
                type: 'primary',
                size: 'small',
                onClick: () => openPlanEdit(row),
              },
              {
                default: () => '编辑',
                icon: () => h(NIcon, null, { default: () => h(CreateOutline) }),
              },
            ),
            !row.issued
              ? h(
                  NButton,
                  {
                    text: true,
                    type: 'info',
                    size: 'small',
                    onClick: () => {
                      if (planStore.issue(row.id)) message.success('已下发至乡镇')
                      else message.warning('已下发过')
                    },
                  },
                  { default: () => '下发' },
                )
              : null,
            h(
              NButton,
              {
                text: true,
                size: 'small',
                onClick: () => confirmPlanDelete(row),
              },
              {
                default: () => '删除',
                icon: () => h(NIcon, null, { default: () => h(TrashOutline) }),
              },
            ),
          ].filter(Boolean),
        },
      )
    },
  },
])

const planModalShow = ref(false)
const planModalMode = ref<'add' | 'edit'>('add')
const planEditingId = ref<string | null>(null)
const planForm = ref({
  year: 2026,
  period: 'Q1' as ImmunityPlanPeriod,
  vaccineName: '',
  targetDesc: '',
  cycleDesc: '',
  officerName: '',
  planStartDate: null as number | null,
  planEndDate: null as number | null,
  remark: '',
})

const periodOptions = (Object.keys(periodLabel) as ImmunityPlanPeriod[]).map((k) => ({
  label: periodLabel[k],
  value: k,
}))

function openPlanAdd() {
  if (planDemoRole.value !== 'county') {
    message.warning('演示：请使用「县级管理员」角色创建计划')
    return
  }
  planModalMode.value = 'add'
  planEditingId.value = null
  planForm.value = {
    year: 2026,
    period: 'Q1',
    vaccineName: '',
    targetDesc: '',
    cycleDesc: '',
    officerName: '',
    planStartDate: Date.now(),
    planEndDate: Date.now() + 86400000 * 30,
    remark: '',
  }
  planModalShow.value = true
}

function openPlanEdit(row: ImmunityPlanRow) {
  planModalMode.value = 'edit'
  planEditingId.value = row.id
  planForm.value = {
    year: row.year,
    period: row.period,
    vaccineName: row.vaccineName,
    targetDesc: row.targetDesc,
    cycleDesc: row.cycleDesc,
    officerName: row.officerName,
    planStartDate: new Date(row.planStartDate).getTime(),
    planEndDate: new Date(row.planEndDate).getTime(),
    remark: row.remark ?? '',
  }
  planModalShow.value = true
}

function submitPlanModal() {
  if (!planForm.value.vaccineName.trim() || !planForm.value.targetDesc.trim()) {
    message.warning('请填写疫苗与免疫对象')
    return
  }
  if (!planForm.value.cycleDesc.trim() || !planForm.value.officerName.trim()) {
    message.warning('请填写周期与防疫员')
    return
  }
  if (!planForm.value.planStartDate || !planForm.value.planEndDate) {
    message.warning('请选择计划起止日期')
    return
  }
  const planStartDate = new Date(planForm.value.planStartDate).toISOString().slice(0, 10)
  const planEndDate = new Date(planForm.value.planEndDate).toISOString().slice(0, 10)
  const base = {
    year: Number(planForm.value.year) || 2026,
    period: planForm.value.period,
    vaccineName: planForm.value.vaccineName.trim(),
    targetDesc: planForm.value.targetDesc.trim(),
    cycleDesc: planForm.value.cycleDesc.trim(),
    officerName: planForm.value.officerName.trim(),
    planStartDate,
    planEndDate,
    remark: planForm.value.remark.trim() || undefined,
  }
  if (planModalMode.value === 'add') {
    planStore.add(base)
    message.success('已创建计划草稿')
  } else if (planEditingId.value) {
    planStore.update(planEditingId.value, base)
    message.success('已保存')
  }
  planModalShow.value = false
}

function confirmPlanDelete(row: ImmunityPlanRow) {
  if (planDemoRole.value !== 'county') return
  dialog.warning({
    title: '确认删除',
    content: '确定删除该免疫计划？',
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: () => {
      planStore.remove(row.id)
      message.success('已删除')
    },
  })
}
</script>

<template>
  <NCard class="page-card page-card--fill" title="免疫管理" :bordered="false">
    <template #header-extra>
      <span class="page-card__hint">记录与县级免疫计划分两栏管理（纯前端演示）</span>
    </template>

    <NTabs v-model:value="mainTab" type="line" class="im-tabs">
      <NTabPane name="records" tab="免疫记录">
        <div class="base-page base-page--table">
          <div class="base-page__toolbar">
            <NInput
              v-model:value="keyword"
              clearable
              placeholder="耳标、疫苗、批号"
              style="width: 16rem"
              @keyup.enter="handleSearch"
            />
            <NButton type="primary" @click="handleSearch">
              <template #icon>
                <SearchOutline />
              </template>
              搜索
            </NButton>
            <NButton type="primary" @click="openAdd">
              <template #icon>
                <AddOutline />
              </template>
              新增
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
              :scroll-x="1000"
              :pagination="pagination"
              pagination-behavior-on-filter="first"
            />
          </div>
        </div>
      </NTabPane>

      <NTabPane name="plans" tab="免疫计划管理">
        <div class="base-page base-page--table">
          <div class="base-page__toolbar">
            <NSelect
              v-model:value="planDemoRole"
              :options="[
                { label: '演示身份：县级管理员', value: 'county' },
                { label: '演示身份：仅查看', value: 'view' },
              ]"
              style="width: 12rem"
            />
            <NInput
              v-model:value="planKeyword"
              clearable
              placeholder="疫苗、对象、防疫员、年度"
              style="width: 16rem"
            />
            <NButton type="primary" @click="openPlanAdd">
              <template #icon>
                <AddOutline />
              </template>
              新建计划
            </NButton>
          </div>
          <p class="im-plan-tip">
            县级可维护年度/季度计划，填写疫苗、对象、周期、防疫员；下发后根据计划止期显示到期提醒（7
            天内预警、超期标红）。
          </p>
          <div class="page-table-wrap">
            <NDataTable
              class="base-table"
              :columns="planColumns"
              :data="filteredPlans"
              :row-key="(row) => row.id"
              :bordered="false"
              :single-line="false"
              :scroll-x="1280"
              :pagination="planPagination"
              pagination-behavior-on-filter="first"
            />
          </div>
        </div>
      </NTabPane>
    </NTabs>

    <NModal
      v-model:show="modalShow"
      preset="card"
      :title="modalMode === 'add' ? '新增' : '编辑'"
      style="width: 28rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="96">
        <NFormItem label="耳标号">
          <NSelect
            v-model:value="form.earTag"
            filterable
            placeholder="选择耳标"
            :options="earTagOptions"
            value-field="value"
            label-field="label"
          />
        </NFormItem>
        <NFormItem label="疫苗名称">
          <NInput v-model:value="form.vaccineName" placeholder="疫苗名称" />
        </NFormItem>
        <NFormItem label="批号">
          <NInput v-model:value="form.batchNo" placeholder="生产批号" />
        </NFormItem>
        <NFormItem label="免疫日期">
          <NDatePicker v-model:value="form.injectDate" type="date" style="width: 100%" />
        </NFormItem>
        <NFormItem label="下次免疫">
          <NDatePicker v-model:value="form.nextDate" type="date" style="width: 100%" />
        </NFormItem>
        <NFormItem label="备注">
          <NInput v-model:value="form.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="modalShow = false">取消</NButton>
          <NButton type="primary" @click="submitModal">确定</NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="planModalShow"
      preset="card"
      :title="planModalMode === 'add' ? '新建免疫计划' : '编辑免疫计划'"
      style="width: 32rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="100">
        <NFormItem label="年度">
          <NInputNumber v-model:value="planForm.year" :min="2024" :max="2035" style="width: 100%" />
        </NFormItem>
        <NFormItem label="周期类型">
          <NSelect v-model:value="planForm.period" :options="periodOptions" />
        </NFormItem>
        <NFormItem label="疫苗">
          <NInput v-model:value="planForm.vaccineName" placeholder="疫苗名称" />
        </NFormItem>
        <NFormItem label="免疫对象">
          <NInput v-model:value="planForm.targetDesc" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
        </NFormItem>
        <NFormItem label="免疫周期">
          <NInput v-model:value="planForm.cycleDesc" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
        </NFormItem>
        <NFormItem label="防疫员">
          <NInput v-model:value="planForm.officerName" placeholder="县级防疫员姓名" />
        </NFormItem>
        <NFormItem label="计划开始">
          <NDatePicker v-model:value="planForm.planStartDate" type="date" style="width: 100%" />
        </NFormItem>
        <NFormItem label="计划结束">
          <NDatePicker v-model:value="planForm.planEndDate" type="date" style="width: 100%" />
        </NFormItem>
        <NFormItem label="备注">
          <NInput v-model:value="planForm.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="planModalShow = false">取消</NButton>
          <NButton type="primary" @click="submitPlanModal">保存</NButton>
        </NSpace>
      </template>
    </NModal>
  </NCard>
</template>

<style scoped>
.page-card__hint {
  font-size: 0.75rem;
  color: #86909c;
  font-weight: normal;
}

.im-tabs :deep(.n-tab-pane) {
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

.im-plan-tip {
  margin: 0;
  font-size: 0.8125rem;
  color: #86909c;
}

.base-table :deep(.n-data-table-th),
.base-table :deep(.n-data-table-td) {
  padding: 0.625rem 0.75rem;
}
</style>
