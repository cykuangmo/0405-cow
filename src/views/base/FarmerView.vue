<script setup lang="ts">
import { h, ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  NCard,
  NDataTable,
  NButton,
  NInput,
  NInputNumber,
  NSelect,
  NSpace,
  NIcon,
  NModal,
  NForm,
  NFormItem,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { SearchOutline, AddOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'
import { useBaseRegionStore } from '@/stores/base/region'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBaseCowStore } from '@/stores/base/cow'
import { useFrontendPagination } from '@/composables/useFrontendPagination'
import { pickMockBilingual } from '@/composables/useMockBilingual'
import type { AppLocale } from '@/i18n'
import type { FarmerRow } from '@/mock/base/farmer'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()
function pick(zh: string, bo?: string) {
  return pickMockBilingual(locale.value as AppLocale, zh, bo)
}
const regionStore = useBaseRegionStore()
const farmerStore = useBaseFarmerStore()
const cowStore = useBaseCowStore()
const { townships } = storeToRefs(regionStore)
const { farmers } = storeToRefs(farmerStore)

const dialog = useDialog()
const message = useMessage()

const keyword = ref('')
const townshipId = ref<string | null>(null)
const villageId = ref<string | null>(null)

const townshipOptions = computed(() => {
  void locale.value
  return townships.value.map((t) => ({ label: pick(t.name, t.nameBo), value: t.id }))
})

const villageOptions = computed(() => {
  void locale.value
  if (townshipId.value) {
    const tw = townships.value.find((t) => t.id === townshipId.value)
    return (tw?.children ?? [])
      .filter((v) => v.type === 'village')
      .map((v) => ({ label: pick(v.name, v.nameBo), value: v.id }))
  }
  const all: { label: string; value: string }[] = []
  for (const tw of townships.value) {
    for (const v of tw.children ?? []) {
      if (v.type !== 'village') continue
      all.push({
        label: `${pick(tw.name, tw.nameBo)} / ${pick(v.name, v.nameBo)}`,
        value: v.id,
      })
    }
  }
  return all
})

const divisionFormOptions = computed(() => {
  void locale.value
  return regionStore.listDivisionSelectOptions().map((o) => {
    const zh = `${o.townshipName} / ${o.villageName} / ${o.groupName}`
    const bo =
      o.townshipNameBo && o.villageNameBo && o.groupNameBo
        ? `${o.townshipNameBo} / ${o.villageNameBo} / ${o.groupNameBo}`
        : undefined
    return { ...o, label: pick(zh, bo) }
  })
})

watch(townshipId, () => {
  villageId.value = null
})

const filteredData = computed(() => {
  let rows = farmers.value
  if (villageId.value) rows = rows.filter((r) => r.villageId === villageId.value)
  else if (townshipId.value) {
    const tw = townships.value.find((t) => t.id === townshipId.value)
    const ids = new Set(
      (tw?.children ?? []).filter((v) => v.type === 'village').map((v) => v.id),
    )
    rows = rows.filter((r) => ids.has(r.villageId))
  }
  const q = keyword.value.trim()
  if (!q) return rows
  const lower = q.toLowerCase()
  return rows.filter(
    (r) =>
      r.headName.includes(q) ||
      (r.headNameBo?.includes(q) ?? false) ||
      r.phone.includes(q) ||
      r.idCard.includes(q) ||
      r.homeAddress.includes(q) ||
      r.villageName.includes(q) ||
      (r.villageNameBo?.includes(q) ?? false) ||
      r.townshipName.includes(q) ||
      (r.townshipNameBo?.includes(q) ?? false) ||
      r.groupName.includes(q) ||
      (r.groupNameBo?.includes(q) ?? false) ||
      r.scaleCurrent.includes(q) ||
      r.facilityDesc.toLowerCase().includes(lower) ||
      (r.facilityDescBo?.includes(q) ?? false) ||
      r.bankAccount.includes(q),
  )
})

const rowTotal = computed(() => filteredData.value.length)
const { pagination, resetPage } = useFrontendPagination(rowTotal)
watch([keyword, townshipId, villageId], () => resetPage())

const modalShow = ref(false)
const modalMode = ref<'add' | 'edit'>('add')
const editingId = ref<string | null>(null)
const form = ref({
  divisionSelect: null as string | null,
  headName: '',
  idCard: '',
  phone: '',
  homeAddress: '',
  familySize: 4,
  laborForce: 2,
  shedAreaSqm: 120,
  scaleCurrent: '',
  facilityDesc: '',
  bankAccount: '',
})

function resolveDivision(groupId: string | null) {
  if (!groupId) return null
  return regionStore.resolveDivisionByGroupId(groupId)
}

function openAdd() {
  modalMode.value = 'add'
  editingId.value = null
  form.value = {
    divisionSelect: divisionFormOptions.value[0]?.value ?? null,
    headName: '',
    idCard: '',
    phone: '',
    homeAddress: '',
    familySize: 4,
    laborForce: 2,
    shedAreaSqm: 120,
    scaleCurrent: '',
    facilityDesc: '',
    bankAccount: '',
  }
  modalShow.value = true
}

function openEdit(row: FarmerRow) {
  modalMode.value = 'edit'
  editingId.value = row.id
  form.value = {
    divisionSelect: row.groupId,
    headName: row.headName,
    idCard: row.idCard,
    phone: row.phone,
    homeAddress: row.homeAddress,
    familySize: row.familySize,
    laborForce: row.laborForce,
    shedAreaSqm: row.shedAreaSqm,
    scaleCurrent: row.scaleCurrent,
    facilityDesc: row.facilityDesc,
    bankAccount: row.bankAccount,
  }
  modalShow.value = true
}

function submitModal() {
  if (!form.value.divisionSelect) {
    message.warning(t('farmer.msgSelectDivision'))
    return
  }
  if (!form.value.headName.trim() || !form.value.phone.trim()) {
    message.warning(t('farmer.msgHeadPhone'))
    return
  }
  const div = resolveDivision(form.value.divisionSelect)
  if (!div) {
    message.warning(t('farmer.msgInvalidDivision'))
    return
  }
  const payload = {
    villageId: div.villageId,
    groupId: form.value.divisionSelect,
    groupName: div.groupName,
    groupNameBo: div.groupNameBo,
    villageName: div.villageName,
    villageNameBo: div.villageNameBo,
    townshipName: div.townshipName,
    townshipNameBo: div.townshipNameBo,
    headName: form.value.headName.trim(),
    idCard: form.value.idCard.trim(),
    phone: form.value.phone.trim(),
    homeAddress: form.value.homeAddress.trim(),
    familySize: Number(form.value.familySize) || 0,
    laborForce: Number(form.value.laborForce) || 0,
    shedAreaSqm: Number(form.value.shedAreaSqm) || 0,
    scaleCurrent: form.value.scaleCurrent.trim(),
    facilityDesc: form.value.facilityDesc.trim(),
    bankAccount: form.value.bankAccount.trim(),
  }
  if (modalMode.value === 'add') {
    farmerStore.addFarmer(payload)
    message.success(t('farmer.msgAdded'))
  } else if (editingId.value) {
    farmerStore.updateFarmer(editingId.value, payload)
    message.success(t('common.saved'))
  }
  modalShow.value = false
}

function confirmDelete(row: FarmerRow) {
  const n = cowStore.countByFarmerId(row.id)
  const name = pick(row.headName, row.headNameBo)
  dialog.warning({
    title: t('common.confirmDeleteTitle'),
    content:
      n > 0
        ? t('farmer.deleteWithCows', { name, n })
        : t('farmer.deletePlain', { name }),
    positiveText: t('common.confirmDeleteOk'),
    negativeText: t('common.cancel'),
    onPositiveClick: () => {
      farmerStore.removeFarmer(row.id)
      message.success(t('common.deleted'))
    },
  })
}

function adminDivisionText(row: FarmerRow) {
  return pick(
    `${row.townshipName} / ${row.villageName} / ${row.groupName}`,
    [row.townshipNameBo, row.villageNameBo, row.groupNameBo].filter(Boolean).join(' / ') ||
      `${row.townshipName} / ${row.villageName} / ${row.groupName}`,
  )
}

const columns = computed((): DataTableColumns<FarmerRow> => {
  void locale.value
  return [
    {
      title: t('common.headName'),
      key: 'headName',
      width: 100,
      ellipsis: { tooltip: true },
      render(row) {
        return pick(row.headName, row.headNameBo)
      },
    },
    { title: t('common.idCard'), key: 'idCard', width: 176, ellipsis: { tooltip: true } },
    { title: t('common.contactPhone'), key: 'phone', width: 128 },
    {
      title: t('common.adminDivision'),
      key: 'division',
      minWidth: 200,
      ellipsis: { tooltip: true },
      render(row) {
        return adminDivisionText(row)
      },
    },
    {
      title: t('common.homeAddress'),
      key: 'homeAddress',
      minWidth: 160,
      ellipsis: { tooltip: true },
    },
    { title: t('common.familySize'), key: 'familySize', width: 88, align: 'center' },
    { title: t('common.laborForce'), key: 'laborForce', width: 88, align: 'center' },
    { title: t('common.shedArea'), key: 'shedAreaSqm', width: 120, align: 'center' },
    {
      title: t('common.scaleCurrent'),
      key: 'scaleCurrent',
      minWidth: 140,
      ellipsis: { tooltip: true },
    },
    {
      title: t('common.facilitySupport'),
      key: 'facilityDesc',
      minWidth: 180,
      ellipsis: { tooltip: true },
      render(row) {
        return pick(row.facilityDesc, row.facilityDescBo)
      },
    },
    {
      title: t('common.bankAccount'),
      key: 'bankAccount',
      minWidth: 200,
      ellipsis: { tooltip: true },
    },
    {
      title: t('common.actions'),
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
                  default: () => t('common.edit'),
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
                  default: () => t('common.delete'),
                  icon: () => h(NIcon, null, { default: () => h(TrashOutline) }),
                },
              ),
            ],
          },
        )
      },
    },
  ]
})

function handleSearch() {
  //
}
</script>

<template>
  <NCard class="page-card page-card--fill" :title="t('farmer.pageTitle')" :bordered="false">
    <template #header-extra>
      <span class="page-card__hint">{{ t('farmer.hint') }}</span>
    </template>

    <div class="base-page base-page--table">
      <div class="base-page__toolbar">
        <NSelect
          v-model:value="townshipId"
          clearable
          :placeholder="t('farmer.phAllTownship')"
          :options="townshipOptions"
          style="width: 11rem"
        />
        <NSelect
          v-model:value="villageId"
          clearable
          :placeholder="t('farmer.phAllVillage')"
          filterable
          :options="villageOptions"
          style="width: 15rem"
        />
        <NInput
          v-model:value="keyword"
          clearable
          :placeholder="t('farmer.searchPh')"
          style="width: 16rem"
          @keyup.enter="handleSearch"
        />
        <NButton type="primary" @click="handleSearch">
          <template #icon>
            <SearchOutline />
          </template>
          {{ t('common.search') }}
        </NButton>
        <NButton type="primary" @click="openAdd">
          <template #icon>
            <AddOutline />
          </template>
          {{ t('common.add') }}
        </NButton>
      </div>

      <div class="page-table-wrap">
        <NDataTable
          class="base-table"
          :columns="columns"
          :data="filteredData"
          :row-key="(row) => row.id"
          :bordered="false"
          :single-line="false"
          :scroll-x="1680"
          :pagination="pagination"
          pagination-behavior-on-filter="first"
        />
      </div>
    </div>

    <NModal
      v-model:show="modalShow"
      preset="card"
      :title="modalMode === 'add' ? t('common.add') : t('common.edit')"
      style="width: 32rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="120">
        <NFormItem :label="t('common.headName')">
          <NInput v-model:value="form.headName" :placeholder="t('farmer.phHeadName')" />
        </NFormItem>
        <NFormItem :label="t('common.idCard')">
          <NInput v-model:value="form.idCard" :placeholder="t('farmer.phIdCard')" />
        </NFormItem>
        <NFormItem :label="t('common.contactPhone')">
          <NInput v-model:value="form.phone" :placeholder="t('farmer.phMobile')" />
        </NFormItem>
        <NFormItem :label="t('common.adminDivision')">
          <NSelect
            v-model:value="form.divisionSelect"
            filterable
            :placeholder="t('farmer.phSelectDivision')"
            :options="divisionFormOptions"
            value-field="value"
            label-field="label"
          />
        </NFormItem>
        <NFormItem :label="t('common.homeAddress')">
          <NInput v-model:value="form.homeAddress" :placeholder="t('farmer.phHomeAddress')" />
        </NFormItem>
        <NFormItem :label="t('common.familySize')">
          <NInputNumber v-model:value="form.familySize" :min="1" :max="30" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.laborForce')">
          <NInputNumber v-model:value="form.laborForce" :min="0" :max="30" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.shedArea')">
          <NInputNumber v-model:value="form.shedAreaSqm" :min="0" :max="99999" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.scaleCurrent')">
          <NInput v-model:value="form.scaleCurrent" :placeholder="t('farmer.phScale')" />
        </NFormItem>
        <NFormItem :label="t('common.facilitySupport')">
          <NInput
            v-model:value="form.facilityDesc"
            type="textarea"
            :placeholder="t('farmer.phFacility')"
            :autosize="{ minRows: 2, maxRows: 5 }"
          />
        </NFormItem>
        <NFormItem :label="t('common.bankAccount')">
          <NInput v-model:value="form.bankAccount" :placeholder="t('farmer.phBank')" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="modalShow = false">{{ t('common.cancel') }}</NButton>
          <NButton type="primary" @click="submitModal">{{ t('common.confirm') }}</NButton>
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
</style>
