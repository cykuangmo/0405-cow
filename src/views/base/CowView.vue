<script setup lang="ts">
import { h, ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import {
  NCard,
  NDataTable,
  NButton,
  NInput,
  NInputNumber,
  NSpace,
  NIcon,
  NModal,
  NForm,
  NFormItem,
  NSelect,
  NRadioGroup,
  NRadio,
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
import type { CowRow } from '@/mock/base/cow'
import { useI18n } from 'vue-i18n'
import { useMobileAppRoute } from '@/composables/useMobileAppRoute'

const { t, locale } = useI18n()
const isMobileApp = useMobileAppRoute()
function pick(zh: string, bo?: string) {
  return pickMockBilingual(locale.value as AppLocale, zh, bo)
}
const router = useRouter()
const regionStore = useBaseRegionStore()
const farmerStore = useBaseFarmerStore()
const cowStore = useBaseCowStore()
const { farmers } = storeToRefs(farmerStore)
const { cows } = storeToRefs(cowStore)

const dialog = useDialog()
const message = useMessage()

const keyword = ref('')

type FarmerWithCows = FarmerRow & { cowList: CowRow[] }

const tableData = computed<FarmerWithCows[]>(() =>
  farmers.value.map((f) => ({
    ...f,
    cowList: cows.value.filter((c) => c.farmerId === f.id),
  })),
)

const filteredData = computed(() => {
  const q = keyword.value.trim()
  if (!q) return tableData.value
  const lower = q.toLowerCase()
  return tableData.value.filter((row) => {
    if (
      row.headName.includes(q) ||
      (row.headNameBo?.includes(q) ?? false) ||
      row.phone.includes(q) ||
      row.villageName.includes(q) ||
      (row.villageNameBo?.includes(q) ?? false) ||
      row.townshipName.includes(q) ||
      (row.townshipNameBo?.includes(q) ?? false)
    )
      return true
    return row.cowList.some(
      (c) =>
        c.earTag.includes(q) ||
        c.breed.includes(q) ||
        (c.breedBo?.includes(q) ?? false) ||
        (c.remark?.includes(q) ?? false) ||
        (c.remarkBo?.includes(q) ?? false) ||
        c.source.toLowerCase().includes(lower) ||
        (c.sourceBo?.includes(q) ?? false),
    )
  })
})

const rowTotal = computed(() => filteredData.value.length)
const { pagination, resetPage } = useFrontendPagination(rowTotal)
watch(keyword, () => resetPage())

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

const farmerSelectOptions = computed(() => {
  void locale.value
  return farmers.value.map((f) => ({
    label: `${pick(f.headName, f.headNameBo)}（${pick(f.townshipName, f.townshipNameBo)}·${pick(f.villageName, f.villageNameBo)}·${pick(f.groupName, f.groupNameBo)}）`,
    value: f.id,
    headName: f.headName,
  }))
})

/* —— 养殖户弹窗 —— */
const farmerModalShow = ref(false)
const farmerModalMode = ref<'add' | 'edit'>('add')
const farmerEditingId = ref<string | null>(null)
const farmerForm = ref({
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

function openFarmerModal(mode: 'add' | 'edit', row?: FarmerRow) {
  farmerModalMode.value = mode
  if (mode === 'add') {
    farmerEditingId.value = null
    farmerForm.value = {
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
  } else if (row) {
    farmerEditingId.value = row.id
    farmerForm.value = {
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
  }
  farmerModalShow.value = true
}

function submitFarmerModal() {
  if (!farmerForm.value.divisionSelect) {
    message.warning(t('farmer.msgSelectDivision'))
    return
  }
  if (!farmerForm.value.headName.trim() || !farmerForm.value.phone.trim()) {
    message.warning(t('farmer.msgHeadPhone'))
    return
  }
  const div = regionStore.resolveDivisionByGroupId(farmerForm.value.divisionSelect)
  if (!div) {
    message.warning(t('farmer.msgInvalidDivision'))
    return
  }
  const payload = {
    villageId: div.villageId,
    groupId: farmerForm.value.divisionSelect,
    groupName: div.groupName,
    groupNameBo: div.groupNameBo,
    villageName: div.villageName,
    villageNameBo: div.villageNameBo,
    townshipName: div.townshipName,
    townshipNameBo: div.townshipNameBo,
    headName: farmerForm.value.headName.trim(),
    idCard: farmerForm.value.idCard.trim(),
    phone: farmerForm.value.phone.trim(),
    homeAddress: farmerForm.value.homeAddress.trim(),
    familySize: Number(farmerForm.value.familySize) || 0,
    laborForce: Number(farmerForm.value.laborForce) || 0,
    shedAreaSqm: Number(farmerForm.value.shedAreaSqm) || 0,
    scaleCurrent: farmerForm.value.scaleCurrent.trim(),
    facilityDesc: farmerForm.value.facilityDesc.trim(),
    bankAccount: farmerForm.value.bankAccount.trim(),
  }
  if (farmerModalMode.value === 'add') {
    farmerStore.addFarmer(payload)
    message.success('已新增养殖户')
  } else if (farmerEditingId.value) {
    farmerStore.updateFarmer(farmerEditingId.value, payload)
    message.success('已保存')
  }
  farmerModalShow.value = false
}

function confirmDeleteFarmer(row: FarmerRow) {
  const n = cowStore.countByFarmerId(row.id)
  const name = pick(row.headName, row.headNameBo)
  dialog.warning({
    title: t('common.confirmDeleteTitle'),
    content:
      n > 0
        ? t('cow.deleteFarmerWithCows', { name, n })
        : t('cow.deleteFarmerPlain', { name }),
    positiveText: t('common.confirmDeleteOk'),
    negativeText: t('common.cancel'),
    onPositiveClick: () => {
      farmerStore.removeFarmer(row.id)
      message.success(t('common.deleted'))
    },
  })
}

/* —— 奶牛弹窗 —— */
const cowModalShow = ref(false)
const cowModalMode = ref<'add' | 'edit'>('add')
const cowEditingId = ref<string | null>(null)
const cowForm = ref({
  farmerId: null as string | null,
  earTag: '',
  breed: '',
  sex: '母' as '母' | '公',
  ageMonths: 18,
  source: '县统一采购引进',
  purchasePrice: 18000,
  subsidyAmount: 8000,
  selfPaid: 10000,
  remark: '',
})

function openCowModal(mode: 'add' | 'edit', farmerId?: string, cow?: CowRow) {
  cowModalMode.value = mode
  if (mode === 'add') {
    cowEditingId.value = null
    cowForm.value = {
      farmerId: farmerId ?? farmerSelectOptions.value[0]?.value ?? null,
      earTag: '',
      breed: '荷斯坦',
      sex: '母',
      ageMonths: 18,
      source: '县统一采购引进',
      purchasePrice: 18000,
      subsidyAmount: 8000,
      selfPaid: 10000,
      remark: '',
    }
  } else if (cow) {
    cowEditingId.value = cow.id
    cowForm.value = {
      farmerId: cow.farmerId,
      earTag: cow.earTag,
      breed: cow.breed,
      sex: cow.sex,
      ageMonths: cow.ageMonths,
      source: cow.source,
      purchasePrice: cow.purchasePrice,
      subsidyAmount: cow.subsidyAmount,
      selfPaid: cow.selfPaid,
      remark: cow.remark ?? '',
    }
  }
  cowModalShow.value = true
}

function submitCowModal() {
  if (!cowForm.value.farmerId) {
    message.warning(t('cow.msgSelectFarmer'))
    return
  }
  if (!cowForm.value.earTag.trim() || !cowForm.value.breed.trim()) {
    message.warning(t('cow.msgEarTagBreed'))
    return
  }
  const fr = farmers.value.find((f) => f.id === cowForm.value.farmerId)
  if (!fr) {
    message.warning(t('cow.msgNoFarmer'))
    return
  }
  const payload = {
    farmerId: cowForm.value.farmerId,
    farmerName: fr.headName,
    farmerNameBo: fr.headNameBo,
    earTag: cowForm.value.earTag.trim(),
    breed: cowForm.value.breed.trim(),
    sex: cowForm.value.sex,
    ageMonths: Number(cowForm.value.ageMonths) || 0,
    source: cowForm.value.source.trim(),
    purchasePrice: Number(cowForm.value.purchasePrice) || 0,
    subsidyAmount: Number(cowForm.value.subsidyAmount) || 0,
    selfPaid: Number(cowForm.value.selfPaid) || 0,
    remark: cowForm.value.remark.trim() || undefined,
  }
  if (cowModalMode.value === 'add') {
    cowStore.addCow(payload)
    message.success('已新增奶牛档案')
  } else if (cowEditingId.value) {
    cowStore.updateCow(cowEditingId.value, payload)
    message.success('已保存')
  }
  cowModalShow.value = false
}

function confirmDeleteCow(cow: CowRow) {
  dialog.warning({
    title: t('common.confirmDeleteTitle'),
    content: t('cow.deleteCow', { tag: cow.earTag }),
    positiveText: t('common.confirmDeleteOk'),
    negativeText: t('common.cancel'),
    onPositiveClick: () => {
      cowStore.removeCow(cow.id)
      message.success(t('common.deleted'))
    },
  })
}

/* —— 新增入口：先选类型 —— */
const pickModalShow = ref(false)
const pickAddKind = ref<'farmer' | 'cow'>('cow')

function openAddPicker() {
  pickAddKind.value = 'cow'
  pickModalShow.value = true
}

function confirmPickAdd() {
  pickModalShow.value = false
  if (pickAddKind.value === 'farmer') openFarmerModal('add')
  else openCowModal('add')
}

const sexSelectOptions = computed(() => {
  void locale.value
  return [
    { label: t('common.female'), value: '母' as const },
    { label: t('common.male'), value: '公' as const },
  ]
})

const columns = computed((): DataTableColumns<FarmerWithCows> => {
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
  {
    title: t('common.townshipVillageGroup'),
    key: 'addr',
    minWidth: 220,
    ellipsis: { tooltip: true },
    render(row) {
      return `${pick(row.townshipName, row.townshipNameBo)} · ${pick(row.villageName, row.villageNameBo)} · ${pick(row.groupName, row.groupNameBo)}`
    },
  },
  { title: t('common.contactPhone'), key: 'phone', width: 130 },
  {
    title: t('common.cowsOnHand'),
    key: 'cnt',
    width: 96,
    align: 'center',
    render(row) {
      return row.cowList.length
    },
  },
  {
    title: t('common.actions'),
    key: 'actions',
    width: 260,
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
                onClick: () =>
                  router.push({
                    name: isMobileApp.value ? 'mobile-app-base-cow-farmer' : 'base-cow-farmer',
                    params: { farmerId: row.id },
                  }),
              },
              { default: () => t('common.cowDetail') },
            ),
            h(
              NButton,
              {
                text: true,
                type: 'primary',
                size: 'small',
                onClick: () => openFarmerModal('edit', row),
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
                onClick: () => confirmDeleteFarmer(row),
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
  <NCard class="page-card page-card--fill" :title="t('cow.pageTitle')" :bordered="false">
    <template #header-extra>
      <span class="page-card__hint">{{ t('cow.hint') }}</span>
    </template>

    <div class="base-page base-page--table">
      <div class="base-page__toolbar">
        <NInput
          v-model:value="keyword"
          clearable
          :placeholder="t('cow.searchPh')"
          style="width: 18rem"
          @keyup.enter="handleSearch"
        />
        <NButton type="primary" @click="handleSearch">
          <template #icon>
            <SearchOutline />
          </template>
          {{ t('common.search') }}
        </NButton>
        <NButton type="primary" @click="openAddPicker">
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
          :scroll-x="1100"
          :pagination="pagination"
          pagination-behavior-on-filter="first"
        />
      </div>
    </div>

    <NModal v-model:show="pickModalShow" preset="card" :title="t('common.add')" style="width: 22rem" :mask-closable="false">
      <NRadioGroup v-model:value="pickAddKind" name="pickAddKind">
        <NSpace vertical>
          <NRadio value="cow">{{ t('cow.pickAddCow') }}</NRadio>
          <NRadio value="farmer">{{ t('cow.pickAddFarmer') }}</NRadio>
        </NSpace>
      </NRadioGroup>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="pickModalShow = false">{{ t('common.cancel') }}</NButton>
          <NButton type="primary" @click="confirmPickAdd">{{ t('common.nextStep') }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="farmerModalShow"
      preset="card"
      :title="farmerModalMode === 'add' ? t('common.add') : t('common.edit')"
      style="width: 32rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="120">
        <NFormItem :label="t('common.headName')">
          <NInput v-model:value="farmerForm.headName" />
        </NFormItem>
        <NFormItem :label="t('common.idCard')">
          <NInput v-model:value="farmerForm.idCard" />
        </NFormItem>
        <NFormItem :label="t('common.contactPhone')">
          <NInput v-model:value="farmerForm.phone" />
        </NFormItem>
        <NFormItem :label="t('common.adminDivision')">
          <NSelect
            v-model:value="farmerForm.divisionSelect"
            filterable
            :placeholder="t('farmer.phSelectDivision')"
            :options="divisionFormOptions"
            value-field="value"
            label-field="label"
          />
        </NFormItem>
        <NFormItem :label="t('common.homeAddress')">
          <NInput v-model:value="farmerForm.homeAddress" />
        </NFormItem>
        <NFormItem :label="t('common.familySize')">
          <NInputNumber v-model:value="farmerForm.familySize" :min="1" :max="30" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.laborForce')">
          <NInputNumber v-model:value="farmerForm.laborForce" :min="0" :max="30" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.shedArea')">
          <NInputNumber v-model:value="farmerForm.shedAreaSqm" :min="0" :max="99999" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.scaleCurrent')">
          <NInput v-model:value="farmerForm.scaleCurrent" :placeholder="t('farmer.phScale')" />
        </NFormItem>
        <NFormItem :label="t('common.facilitySupport')">
          <NInput
            v-model:value="farmerForm.facilityDesc"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 5 }"
          />
        </NFormItem>
        <NFormItem :label="t('common.bankAccount')">
          <NInput v-model:value="farmerForm.bankAccount" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="farmerModalShow = false">{{ t('common.cancel') }}</NButton>
          <NButton type="primary" @click="submitFarmerModal">{{ t('common.confirm') }}</NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="cowModalShow"
      preset="card"
      :title="cowModalMode === 'add' ? t('common.add') : t('common.edit')"
      style="width: 28rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="108">
        <NFormItem :label="t('common.belongFarmer')">
          <NSelect
            v-model:value="cowForm.farmerId"
            filterable
            :placeholder="t('common.selectFarmer')"
            :options="farmerSelectOptions"
            value-field="value"
            label-field="label"
          />
        </NFormItem>
        <NFormItem :label="t('common.earTag')">
          <NInput v-model:value="cowForm.earTag" :placeholder="t('common.earTagPh')" />
        </NFormItem>
        <NFormItem :label="t('common.breed')">
          <NInput v-model:value="cowForm.breed" />
        </NFormItem>
        <NFormItem :label="t('common.sex')">
          <NSelect v-model:value="cowForm.sex" :options="sexSelectOptions" />
        </NFormItem>
        <NFormItem :label="t('common.ageMonths')">
          <NInputNumber v-model:value="cowForm.ageMonths" :min="0" :max="240" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.source')">
          <NInput v-model:value="cowForm.source" />
        </NFormItem>
        <NFormItem :label="t('common.purchasePrice')">
          <NInputNumber v-model:value="cowForm.purchasePrice" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.subsidy')">
          <NInputNumber v-model:value="cowForm.subsidyAmount" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.selfPaid')">
          <NInputNumber v-model:value="cowForm.selfPaid" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem :label="t('common.remark')">
          <NInput v-model:value="cowForm.remark" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="cowModalShow = false">{{ t('common.cancel') }}</NButton>
          <NButton type="primary" @click="submitCowModal">{{ t('common.confirm') }}</NButton>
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
