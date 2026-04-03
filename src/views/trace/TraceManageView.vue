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
  NSelect,
  NForm,
  NFormItem,
  NModal,
  NSpace,
  NIcon,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { SearchOutline, QrCodeOutline, AddOutline, TrashOutline } from '@vicons/ionicons5'
import { useBaseCowStore } from '@/stores/base/cow'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useTraceCowArchiveStore } from '@/stores/trace/cowArchive'
import { useFrontendPagination } from '@/composables/useFrontendPagination'
import { useMockBilingual } from '@/composables/useMockBilingual'
import type { CowRow } from '@/mock/base/cow'
import { useMobileAppRoute } from '@/composables/useMobileAppRoute'

const { pick } = useMockBilingual()
const isMobileApp = useMobileAppRoute()
const router = useRouter()
const dialog = useDialog()
const message = useMessage()
const cowStore = useBaseCowStore()
const farmerStore = useBaseFarmerStore()
const traceArchiveStore = useTraceCowArchiveStore()
const { cows } = storeToRefs(cowStore)
const { farmers } = storeToRefs(farmerStore)

const keyword = ref('')

const farmerSelectOptions = computed(() =>
  farmers.value.map((f) => ({
    label: `${pick(f.headName, f.headNameBo)}（${pick(f.townshipName, f.townshipNameBo)}·${pick(f.villageName, f.villageNameBo)}）`,
    value: f.id,
  })),
)

const filtered = computed(() => {
  const q = keyword.value.trim()
  if (!q) return cows.value
  return cows.value.filter(
    (c) =>
      c.earTag.includes(q) ||
      c.farmerName.includes(q) ||
      c.breed.includes(q) ||
      c.id.includes(q),
  )
})

const rowTotal = computed(() => filtered.value.length)
const { pagination, resetPage } = useFrontendPagination(rowTotal)
watch(keyword, () => resetPage())

function openArchive(row: CowRow) {
  router.push({
    name: isMobileApp.value ? 'mobile-app-trace-archive' : 'trace-archive',
    params: { cowId: row.id },
  })
}

function confirmDelete(row: CowRow) {
  dialog.warning({
    title: '确认删除',
    content: `确定删除耳标「${row.earTag}」的档案？删除后不可恢复。`,
    positiveText: '确定删除',
    negativeText: '取消',
    onPositiveClick: () => {
      traceArchiveStore.resetCow(row.id)
      cowStore.removeCow(row.id)
      message.success('已删除')
    },
  })
}

const addModalShow = ref(false)
const addForm = ref({
  farmerId: null as string | null,
  earTag: '',
  breed: '荷斯坦',
  sex: '母' as '母' | '公',
  ageMonths: 18,
  source: '县统一采购引进',
  purchasePrice: 18000,
  subsidyAmount: 8000,
  selfPaid: 10000,
  remark: '',
})

function openAdd() {
  addForm.value = {
    farmerId: farmerSelectOptions.value[0]?.value ?? null,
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
  addModalShow.value = true
}

function submitAdd() {
  if (!addForm.value.farmerId) {
    message.warning('请选择所属养殖户')
    return
  }
  if (!addForm.value.earTag.trim() || !addForm.value.breed.trim()) {
    message.warning('请填写耳标号与品种')
    return
  }
  const fr = farmers.value.find((f) => f.id === addForm.value.farmerId)
  if (!fr) {
    message.warning('养殖户不存在')
    return
  }
  cowStore.addCow({
    farmerId: addForm.value.farmerId,
    farmerName: fr.headName,
    farmerNameBo: fr.headNameBo,
    earTag: addForm.value.earTag.trim(),
    breed: addForm.value.breed.trim(),
    sex: addForm.value.sex,
    ageMonths: Number(addForm.value.ageMonths) || 0,
    source: addForm.value.source.trim(),
    purchasePrice: Number(addForm.value.purchasePrice) || 0,
    subsidyAmount: Number(addForm.value.subsidyAmount) || 0,
    selfPaid: Number(addForm.value.selfPaid) || 0,
    remark: addForm.value.remark.trim() || undefined,
  })
  message.success('已新增')
  addModalShow.value = false
}

const columns: DataTableColumns<CowRow> = [
  { title: '耳标号', key: 'earTag', width: 130, ellipsis: { tooltip: true } },
  { title: '养殖户', key: 'farmerName', width: 110, ellipsis: { tooltip: true } },
  { title: '品种', key: 'breed', width: 120, ellipsis: { tooltip: true } },
  { title: '性别', key: 'sex', width: 64 },
  { title: '月龄', key: 'ageMonths', width: 72 },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render(row) {
      return h(NSpace, { size: 14, align: 'center' }, () => [
        h(
          NButton,
          {
            text: true,
            type: 'primary',
            onClick: () => openArchive(row),
          },
          {
            default: () => '溯源档案',
            icon: () => h(NIcon, null, { default: () => h(QrCodeOutline) }),
          },
        ),
        h(
          NButton,
          {
            text: true,
            type: 'error',
            onClick: () => confirmDelete(row),
          },
          {
            default: () => '删除',
            icon: () => h(NIcon, null, { default: () => h(TrashOutline) }),
          },
        ),
      ])
    },
  },
]
</script>

<template>
  <div class="base-page base-page--table">
    <NCard class="page-card" :bordered="false" title="溯源管理">
      <template #header-extra>
        <NSpace align="center">
          <NButton type="primary" @click="openAdd">
            <template #icon>
              <NIcon :component="AddOutline" />
            </template>
            新增
          </NButton>
          <NInput
            v-model:value="keyword"
            clearable
            placeholder="搜索耳标、养殖户、品种"
            style="width: 260px"
          >
            <template #prefix>
              <NIcon :component="SearchOutline" />
            </template>
          </NInput>
        </NSpace>
      </template>
      <NDataTable
        :columns="columns"
        :data="filtered"
        :pagination="pagination"
        :bordered="false"
        :scroll-x="860"
        size="small"
        :row-key="(r: CowRow) => r.id"
      />
    </NCard>

    <NModal
      v-model:show="addModalShow"
      preset="card"
      title="新增奶牛档案"
      style="width: 520px"
      :bordered="false"
      size="huge"
    >
      <NForm label-placement="left" label-width="96">
        <NFormItem label="所属养殖户">
          <NSelect
            v-model:value="addForm.farmerId"
            :options="farmerSelectOptions"
            placeholder="请选择"
            filterable
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="耳标号">
          <NInput v-model:value="addForm.earTag" placeholder="必填" />
        </NFormItem>
        <NFormItem label="品种">
          <NInput v-model:value="addForm.breed" />
        </NFormItem>
        <NFormItem label="性别">
          <NSelect
            v-model:value="addForm.sex"
            :options="[
              { label: '母', value: '母' },
              { label: '公', value: '公' },
            ]"
            style="width: 120px"
          />
        </NFormItem>
        <NFormItem label="月龄">
          <NInputNumber v-model:value="addForm.ageMonths" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="来源">
          <NInput v-model:value="addForm.source" />
        </NFormItem>
        <NFormItem label="采购价">
          <NInputNumber v-model:value="addForm.purchasePrice" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="补贴额">
          <NInputNumber v-model:value="addForm.subsidyAmount" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="自付">
          <NInputNumber v-model:value="addForm.selfPaid" :min="0" style="width: 100%" />
        </NFormItem>
        <NFormItem label="备注">
          <NInput v-model:value="addForm.remark" type="textarea" :rows="2" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="addModalShow = false">取消</NButton>
          <NButton type="primary" @click="submitAdd">确定</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>
