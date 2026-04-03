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
  NDrawer,
  NDrawerContent,
  NTag,
  NSteps,
  NStep,
  NDivider,
  NRadioGroup,
  NRadio,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { SearchOutline, AddOutline, TrashOutline, GitBranchOutline } from '@vicons/ionicons5'
import { useBaseCowStore } from '@/stores/base/cow'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBreedingEliminateStore } from '@/stores/breeding/eliminate'
import { useFrontendPagination } from '@/composables/useFrontendPagination'
import type { EliminateRow, EliminateWorkflowStatus } from '@/mock/breeding/eliminate'

const cowStore = useBaseCowStore()
const farmerStore = useBaseFarmerStore()
const eliminateStore = useBreedingEliminateStore()
const { cows } = storeToRefs(cowStore)
const { farmers } = storeToRefs(farmerStore)
const { rows } = storeToRefs(eliminateStore)

const dialog = useDialog()
const message = useMessage()

const keyword = ref('')

const statusLabel: Record<EliminateWorkflowStatus, string> = {
  pending_village: '待村级初审',
  pending_township: '待乡级复审',
  pending_county: '待县级备案',
  pending_farmer_impl: '待农户实施上传',
  pending_village_verify: '待村级核验',
  pending_township_final: '待乡级确认归档',
  archived: '已归档',
  rejected: '已驳回',
}

const statusTagType = (s: EliminateWorkflowStatus) => {
  if (s === 'archived') return 'success'
  if (s === 'rejected') return 'error'
  return 'info'
}

const filtered = computed(() => {
  const q = keyword.value.trim()
  if (!q) return rows.value
  const lower = q.toLowerCase()
  return rows.value.filter(
    (r) =>
      r.earTag.includes(q) ||
      r.farmerName.includes(q) ||
      r.villageName.includes(q) ||
      r.townshipName.includes(q) ||
      r.reason.toLowerCase().includes(lower) ||
      r.handler.includes(q),
  )
})

const rowTotal = computed(() => filtered.value.length)
const { pagination, resetPage } = useFrontendPagination(rowTotal)
watch(keyword, () => resetPage())

const earTagOptions = computed(() =>
  cows.value.map((c) => ({
    label: `${c.earTag}（${c.farmerName}）`,
    value: c.earTag,
    farmerId: c.farmerId,
    farmerName: c.farmerName,
  })),
)

const modalShow = ref(false)
const form = ref({
  earTag: null as string | null,
  farmerName: '',
  villageName: '',
  townshipName: '',
  eliminateDate: null as number | null,
  reason: '',
  handler: '',
  remark: '',
})

function syncFromEarTag(earTag: string | null) {
  if (!earTag) {
    form.value.farmerName = ''
    form.value.villageName = ''
    form.value.townshipName = ''
    return
  }
  const cow = cows.value.find((c) => c.earTag === earTag)
  if (!cow) return
  form.value.farmerName = cow.farmerName
  const f = farmers.value.find((x) => x.id === cow.farmerId)
  form.value.villageName = f?.villageName ?? ''
  form.value.townshipName = f?.townshipName ?? ''
}

function openAdd() {
  const first = earTagOptions.value[0]
  form.value = {
    earTag: first?.value ?? null,
    farmerName: '',
    villageName: '',
    townshipName: '',
    eliminateDate: Date.now(),
    reason: '',
    handler: '',
    remark: '',
  }
  syncFromEarTag(form.value.earTag)
  modalShow.value = true
}

function submitModal() {
  if (!form.value.earTag?.trim()) {
    message.warning('请选择耳标号')
    return
  }
  if (!form.value.eliminateDate) {
    message.warning('请选择淘汰日期')
    return
  }
  if (!form.value.reason.trim() || !form.value.handler.trim()) {
    message.warning('请填写淘汰原因与处理人')
    return
  }
  const eliminateDate = new Date(form.value.eliminateDate).toISOString().slice(0, 10)
  eliminateStore.add({
    earTag: form.value.earTag.trim(),
    farmerName: form.value.farmerName.trim(),
    villageName: form.value.villageName.trim(),
    townshipName: form.value.townshipName.trim(),
    eliminateDate,
    reason: form.value.reason.trim(),
    handler: form.value.handler.trim(),
    remark: form.value.remark.trim() || undefined,
  })
  message.success('已提交申报，进入村级初审')
  modalShow.value = false
}

function confirmDelete(row: EliminateRow) {
  if (row.status === 'archived') {
    message.warning('已归档记录不可删除')
    return
  }
  dialog.warning({
    title: '确认删除',
    content: `确定删除耳标「${row.earTag}」的淘汰记录？删除后不可恢复。`,
    positiveText: '确定删除',
    negativeText: '取消',
    onPositiveClick: () => {
      eliminateStore.remove(row.id)
      message.success('已删除')
    },
  })
}

/** 演示：切换身份以操作对应节点 */
const demoRole = ref<'village' | 'township' | 'county' | 'farmer'>('village')
const drawerShow = ref(false)
const activeRow = ref<EliminateRow | null>(null)

const auditOpinion = ref('')
const auditAttach = ref('')
const rejectReason = ref('')
const passOrReject = ref<'pass' | 'reject'>('pass')
const farmerPhotos = ref('')
const farmerVoucher = ref('')

watch(drawerShow, (v) => {
  if (!v) {
    activeRow.value = null
    auditOpinion.value = ''
    auditAttach.value = ''
    rejectReason.value = ''
    passOrReject.value = 'pass'
    farmerPhotos.value = ''
    farmerVoucher.value = ''
  }
})

function openFlow(row: EliminateRow) {
  activeRow.value = row
  drawerShow.value = true
}

function refreshActive() {
  if (!activeRow.value) return
  const latest = rows.value.find((r) => r.id === activeRow.value!.id)
  if (latest) activeRow.value = latest
}

function stepCurrent(row: EliminateRow): number {
  const m: Record<EliminateWorkflowStatus, number> = {
    pending_village: 0,
    pending_township: 1,
    pending_county: 2,
    pending_farmer_impl: 3,
    pending_village_verify: 4,
    pending_township_final: 5,
    archived: 5,
    rejected: 0,
  }
  return m[row.status] ?? 0
}

function canOperate(): boolean {
  const row = activeRow.value
  if (!row || row.status === 'archived') return false
  if (row.status === 'rejected') return demoRole.value === 'farmer'
  const r = demoRole.value
  if (r === 'village' && row.status === 'pending_village') return true
  if (r === 'township' && row.status === 'pending_township') return true
  if (r === 'county' && row.status === 'pending_county') return true
  if (r === 'farmer' && row.status === 'pending_farmer_impl') return true
  if (r === 'village' && row.status === 'pending_village_verify') return true
  if (r === 'township' && row.status === 'pending_township_final') return true
  return false
}

function submitAudit() {
  const row = activeRow.value
  if (!row) return
  if (!auditOpinion.value.trim() || !auditAttach.value.trim()) {
    message.warning('请填写审核意见与签字盖章材料说明')
    return
  }
  if (passOrReject.value === 'reject' && !rejectReason.value.trim()) {
    message.warning('不通过须填写驳回原因')
    return
  }
  const id = row.id
  const o = auditOpinion.value.trim()
  const a = auditAttach.value.trim()
  const rr = rejectReason.value.trim()
  let ok = false
  if (row.status === 'pending_village' && demoRole.value === 'village') {
    ok =
      passOrReject.value === 'pass'
        ? eliminateStore.villagePass(id, o, a)
        : eliminateStore.villageReject(id, o, a, rr)
  } else if (row.status === 'pending_township' && demoRole.value === 'township') {
    ok =
      passOrReject.value === 'pass'
        ? eliminateStore.townshipPass(id, o, a)
        : eliminateStore.townshipReject(id, o, a, rr)
  } else if (row.status === 'pending_county' && demoRole.value === 'county') {
    ok =
      passOrReject.value === 'pass'
        ? eliminateStore.countyPass(id, o, a)
        : eliminateStore.countyReject(id, o, a, rr)
  } else if (row.status === 'pending_village_verify' && demoRole.value === 'village') {
    ok =
      passOrReject.value === 'pass'
        ? eliminateStore.villageVerifyPass(id, o, a)
        : eliminateStore.villageVerifyReject(id, o, a, rr)
  } else if (row.status === 'pending_township_final' && demoRole.value === 'township') {
    ok =
      passOrReject.value === 'pass'
        ? eliminateStore.townshipFinalPass(id, o, a)
        : eliminateStore.townshipFinalReject(id, o, a, rr)
  }
  if (ok) {
    message.success(passOrReject.value === 'pass' ? '已通过' : '已驳回')
    refreshActive()
    auditOpinion.value = ''
    auditAttach.value = ''
    rejectReason.value = ''
  } else message.warning('当前环节与演示身份不匹配，或状态已变化')
}

function submitFarmerImpl() {
  const row = activeRow.value
  if (!row || row.status !== 'pending_farmer_impl' || demoRole.value !== 'farmer') {
    message.warning('请以「农户」身份在办理待实施上传的环节操作')
    return
  }
  if (!farmerPhotos.value.trim() || !farmerVoucher.value.trim()) {
    message.warning('请填写现场照片说明与出售/无害化凭证说明')
    return
  }
  if (eliminateStore.farmerSubmitImplementation(row.id, farmerPhotos.value.trim(), farmerVoucher.value.trim())) {
    message.success('已提交，待村级核验')
    refreshActive()
    farmerPhotos.value = ''
    farmerVoucher.value = ''
  }
}

function resubmit() {
  const row = activeRow.value
  if (!row || row.status !== 'rejected') return
  if (eliminateStore.resubmitAfterReject(row.id)) {
    message.success('已重新提交，请村级初审')
    refreshActive()
  }
}

const columns = computed((): DataTableColumns<EliminateRow> => [
  { title: '耳标号', key: 'earTag', width: 140, ellipsis: { tooltip: true } },
  { title: '养殖户', key: 'farmerName', width: 100, ellipsis: { tooltip: true } },
  { title: '乡镇', key: 'townshipName', width: 100, ellipsis: { tooltip: true } },
  { title: '村', key: 'villageName', width: 100, ellipsis: { tooltip: true } },
  { title: '淘汰日期', key: 'eliminateDate', width: 112 },
  {
    title: '流程状态',
    key: 'status',
    width: 150,
    render(row) {
      return h(
        NTag,
        { size: 'small', type: statusTagType(row.status), bordered: false },
        { default: () => statusLabel[row.status] },
      )
    },
  },
  { title: '原因', key: 'reason', minWidth: 160, ellipsis: { tooltip: true } },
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
                default: () => '流程办理',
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

function handleSearch() {
  //
}
</script>

<template>
  <NCard class="page-card page-card--fill" title="土杂牛淘汰" :bordered="false">
    <template #header-extra>
      <span class="page-card__hint"
        >三级审核：村初审 → 乡复审 → 县备案；通过后农户上传实施材料，村核验、乡确认后归档（演示可切换身份）</span
      >
    </template>

    <div class="base-page base-page--table">
      <div class="base-page__toolbar">
        <NSelect
          v-model:value="demoRole"
          :options="[
            { label: '演示身份：村级', value: 'village' },
            { label: '演示身份：乡级', value: 'township' },
            { label: '演示身份：县级', value: 'county' },
            { label: '演示身份：农户', value: 'farmer' },
          ]"
          style="width: 11rem"
        />
        <NInput
          v-model:value="keyword"
          clearable
          placeholder="耳标、养殖户、乡镇村、原因"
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
          新增申报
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

    <NModal
      v-model:show="modalShow"
      preset="card"
      title="新增淘汰申报"
      style="width: 28rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="96">
        <NFormItem label="耳标号">
          <NSelect
            :value="form.earTag"
            filterable
            placeholder="选择奶牛耳标"
            :options="earTagOptions"
            value-field="value"
            label-field="label"
            @update:value="
              (v) => {
                form.earTag = v
                syncFromEarTag(v)
              }
            "
          />
        </NFormItem>
        <NFormItem label="养殖户">
          <NInput v-model:value="form.farmerName" placeholder="随耳标带出" />
        </NFormItem>
        <NFormItem label="乡镇">
          <NInput v-model:value="form.townshipName" placeholder="随耳标带出" />
        </NFormItem>
        <NFormItem label="行政村">
          <NInput v-model:value="form.villageName" placeholder="随耳标带出" />
        </NFormItem>
        <NFormItem label="淘汰日期">
          <NDatePicker v-model:value="form.eliminateDate" type="date" style="width: 100%" />
        </NFormItem>
        <NFormItem label="淘汰原因">
          <NInput v-model:value="form.reason" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
        </NFormItem>
        <NFormItem label="处理人">
          <NInput v-model:value="form.handler" placeholder="经办人/单位" />
        </NFormItem>
        <NFormItem label="备注">
          <NInput v-model:value="form.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="modalShow = false">取消</NButton>
          <NButton type="primary" @click="submitModal">提交申报</NButton>
        </NSpace>
      </template>
    </NModal>

    <NDrawer v-model:show="drawerShow" :width="420" placement="right">
      <NDrawerContent v-if="activeRow" title="淘汰流程办理" closable>
        <div class="ev-meta">
          <div><strong>耳标</strong> {{ activeRow.earTag }}</div>
          <div><strong>户主</strong> {{ activeRow.farmerName }}</div>
          <div><strong>区划</strong> {{ activeRow.townshipName }} / {{ activeRow.villageName }}</div>
          <div>
            <strong>状态</strong>
            <NTag size="small" :type="statusTagType(activeRow.status)" style="margin-left: 8px">{{
              statusLabel[activeRow.status]
            }}</NTag>
          </div>
          <div v-if="activeRow.rejectReason" class="ev-reject">
            <strong>驳回原因</strong> {{ activeRow.rejectReason }}
          </div>
        </div>

        <NDivider />

        <NSteps vertical :current="stepCurrent(activeRow)" size="small">
          <NStep title="村级初审" description="审核意见 + 签字盖章材料" />
          <NStep title="乡级复审" />
          <NStep title="县级备案" />
          <NStep title="农户实施" description="现场照片、出售/无害化凭证" />
          <NStep title="村级核验" />
          <NStep title="乡级确认归档" />
        </NSteps>

        <NDivider>已办记录</NDivider>
        <div class="ev-history">
          <div v-if="activeRow.villageReview" class="ev-audit-block">
            <div class="ev-audit-block__title">村级初审</div>
            <div>意见：{{ activeRow.villageReview.opinion }}</div>
            <div>材料：{{ activeRow.villageReview.attachmentNote }}</div>
            <div v-if="activeRow.villageReview.at" class="ev-muted">
              时间：{{ activeRow.villageReview.at.slice(0, 19).replace('T', ' ') }}
            </div>
          </div>
          <div v-if="activeRow.townshipReview" class="ev-audit-block">
            <div class="ev-audit-block__title">乡级复审</div>
            <div>意见：{{ activeRow.townshipReview.opinion }}</div>
            <div>材料：{{ activeRow.townshipReview.attachmentNote }}</div>
            <div v-if="activeRow.townshipReview.at" class="ev-muted">
              时间：{{ activeRow.townshipReview.at.slice(0, 19).replace('T', ' ') }}
            </div>
          </div>
          <div v-if="activeRow.countyFiling" class="ev-audit-block">
            <div class="ev-audit-block__title">县级备案</div>
            <div>意见：{{ activeRow.countyFiling.opinion }}</div>
            <div>材料：{{ activeRow.countyFiling.attachmentNote }}</div>
            <div v-if="activeRow.countyFiling.at" class="ev-muted">
              时间：{{ activeRow.countyFiling.at.slice(0, 19).replace('T', ' ') }}
            </div>
          </div>
          <div v-if="activeRow.farmerImpl" class="ev-audit-block">
            <div class="ev-audit-block__title">农户实施材料</div>
            <div>现场照片：{{ activeRow.farmerImpl.sitePhotosNote }}</div>
            <div>出售/无害化凭证：{{ activeRow.farmerImpl.saleOrHarmlessNote }}</div>
          </div>
          <div v-if="activeRow.villageVerify" class="ev-audit-block">
            <div class="ev-audit-block__title">村级核验</div>
            <div>意见：{{ activeRow.villageVerify.opinion }}</div>
            <div>材料：{{ activeRow.villageVerify.attachmentNote }}</div>
            <div v-if="activeRow.villageVerify.at" class="ev-muted">
              时间：{{ activeRow.villageVerify.at.slice(0, 19).replace('T', ' ') }}
            </div>
          </div>
          <div v-if="activeRow.townshipFinal" class="ev-audit-block">
            <div class="ev-audit-block__title">乡级确认</div>
            <div>意见：{{ activeRow.townshipFinal.opinion }}</div>
            <div>材料：{{ activeRow.townshipFinal.attachmentNote }}</div>
            <div v-if="activeRow.townshipFinal.at" class="ev-muted">
              时间：{{ activeRow.townshipFinal.at.slice(0, 19).replace('T', ' ') }}
            </div>
          </div>
          <div v-if="activeRow.archivedAt" class="ev-muted">归档时间：{{ activeRow.archivedAt.slice(0, 19) }}</div>
        </div>

        <NDivider>当前办理</NDivider>
        <div v-if="activeRow.status === 'archived'" class="ev-muted">已归档，不可修改。</div>

        <template v-else-if="activeRow.status === 'rejected'">
          <p class="ev-muted">材料已退回，请修改后重新提交。</p>
          <NButton
            v-if="demoRole === 'farmer'"
            type="primary"
            block
            style="margin-top: 8px"
            @click="resubmit"
          >
            重新提交
          </NButton>
          <p v-else class="ev-muted">请切换为「演示身份：农户」后点击重新提交。</p>
        </template>

        <template v-else-if="activeRow.status === 'pending_farmer_impl' && demoRole === 'farmer'">
          <NForm label-placement="top">
            <NFormItem label="现场照片说明（演示：可填文件名列表）">
              <NInput v-model:value="farmerPhotos" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
            </NFormItem>
            <NFormItem label="出售 / 无害化凭证说明">
              <NInput v-model:value="farmerVoucher" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
            </NFormItem>
          </NForm>
          <NButton type="primary" block @click="submitFarmerImpl">提交实施材料</NButton>
        </template>

        <template v-else-if="canOperate()">
          <NRadioGroup v-model:value="passOrReject" name="pr" style="margin-bottom: 12px">
            <NSpace>
              <NRadio value="pass">通过</NRadio>
              <NRadio value="reject">不通过并退回</NRadio>
            </NSpace>
          </NRadioGroup>
          <NForm label-placement="top">
            <NFormItem label="审核意见">
              <NInput v-model:value="auditOpinion" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
            </NFormItem>
            <NFormItem label="签字盖章材料（演示：填文件名或说明）">
              <NInput v-model:value="auditAttach" type="textarea" :autosize="{ minRows: 2, maxRows: 3 }" />
            </NFormItem>
            <NFormItem v-if="passOrReject === 'reject'" label="驳回原因">
              <NInput v-model:value="rejectReason" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
            </NFormItem>
          </NForm>
          <NButton type="primary" block @click="submitAudit">提交</NButton>
        </template>

        <p v-else class="ev-muted">
          请根据当前状态将左上角「演示身份」切换为
          <template v-if="activeRow.status === 'pending_village'">村级</template>
          <template v-else-if="activeRow.status === 'pending_township'">乡级</template>
          <template v-else-if="activeRow.status === 'pending_county'">县级</template>
          <template v-else-if="activeRow.status === 'pending_farmer_impl'">农户</template>
          <template v-else-if="activeRow.status === 'pending_village_verify'">村级</template>
          <template v-else-if="activeRow.status === 'pending_township_final'">乡级</template>
          后再办理。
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
  max-width: 28rem;
  text-align: right;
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

.base-table :deep(.n-data-table-th),
.base-table :deep(.n-data-table-td) {
  padding: 0.625rem 0.75rem;
}

.ev-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.875rem;
}

.ev-reject {
  color: #d03050;
}

.ev-muted {
  color: #86909c;
  font-size: 0.8125rem;
  margin-top: 8px;
}

.ev-history {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ev-audit-block {
  background: #fafafc;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 0.8125rem;
}

.ev-audit-block__title {
  font-weight: 600;
  margin-bottom: 4px;
}
</style>
