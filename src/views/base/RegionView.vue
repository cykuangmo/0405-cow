<script setup lang="ts">
import { h, ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  NCard,
  NDataTable,
  NButton,
  NInput,
  NSpace,
  NTag,
  NIcon,
  NModal,
  NForm,
  NFormItem,
  useDialog,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { SearchOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'
import { useBaseRegionStore } from '@/stores/base/region'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { pickMockBilingual } from '@/composables/useMockBilingual'
import type { AppLocale } from '@/i18n'
import type { RegionRow, RegionType } from '@/mock/base/region'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()
function pick(zh: string, bo?: string) {
  return pickMockBilingual(locale.value as AppLocale, zh, bo)
}

const regionStore = useBaseRegionStore()
const farmerStore = useBaseFarmerStore()
const { tree } = storeToRefs(regionStore)

const dialog = useDialog()
const message = useMessage()

const keyword = ref('')

function rowMatches(r: RegionRow, q: string, lower: string): boolean {
  if (r.name.toLowerCase().includes(lower) || r.code.includes(q) || (r.contact?.includes(q) ?? false))
    return true
  if (r.nameBo?.includes(q)) return true
  return false
}

function filterTree(rows: RegionRow[], q: string): RegionRow[] {
  const tq = q.trim()
  if (!tq) return rows
  const lower = tq.toLowerCase()
  const out: RegionRow[] = []
  for (const r of rows) {
    const sub = r.children?.length ? filterTree(r.children, q) : []
    const self = rowMatches(r, tq, lower)
    if (self) {
      out.push({ ...r, children: r.children })
    } else if (sub.length) {
      out.push({ ...r, children: sub })
    }
  }
  return out
}

const displayData = computed(() => filterTree(tree.value, keyword.value))

const expandedRowKeys = ref<string[]>([])
watch(
  () => tree.value.map((r) => r.id).join(','),
  () => {
    if (expandedRowKeys.value.length === 0 && tree.value[0]?.id) {
      expandedRowKeys.value = [tree.value[0]!.id]
    }
  },
  { immediate: true },
)

const modalShow = ref(false)
const editId = ref<string | null>(null)
const editRowType = ref<RegionType | null>(null)
const form = ref({ name: '', code: '', contact: '' })

function typeLabel(tp: RegionType): string {
  switch (tp) {
    case 'township':
      return t('region.typeTownship')
    case 'village':
      return t('region.typeVillage')
    case 'group':
      return t('region.typeGroup')
    default:
      return tp
  }
}

function tagType(tp: RegionType): 'default' | 'info' | 'success' | 'warning' {
  if (tp === 'township') return 'info'
  if (tp === 'village') return 'warning'
  return 'default'
}

function openEdit(row: RegionRow) {
  editId.value = row.id
  editRowType.value = row.type
  form.value = {
    name: row.name,
    code: row.code,
    contact: row.contact ?? '',
  }
  modalShow.value = true
}

function submitModal() {
  const id = editId.value
  if (!id || !form.value.name.trim() || !form.value.code.trim()) {
    message.warning(t('region.msgFillNameCode'))
    return
  }
  const patch: Parameters<typeof regionStore.updateNode>[1] = {
    name: form.value.name,
    code: form.value.code,
  }
  if (editRowType.value !== 'group') {
    patch.contact = form.value.contact
  }
  regionStore.updateNode(id, patch)
  message.success(t('common.saved'))
  modalShow.value = false
}

function deleteScopeKey(tp: RegionType): string {
  switch (tp) {
    case 'township':
      return t('region.deleteScopeTownship')
    case 'village':
      return t('region.deleteScopeVillage')
    case 'group':
      return t('region.deleteScopeGroup')
    default:
      return ''
  }
}

function confirmDelete(row: RegionRow) {
  const villageIds = regionStore.getVillageIdsUnder(row.id)
  if (farmerStore.hasFarmerInVillages(villageIds)) {
    message.warning(t('region.msgHasFarmers'))
    return
  }
  const scope = deleteScopeKey(row.type)
  dialog.warning({
    title: t('common.confirmDeleteTitle'),
    content: t('region.deleteContent', { scope, name: pick(row.name, row.nameBo) }),
    positiveText: t('common.confirmDeleteOk'),
    negativeText: t('common.cancel'),
    onPositiveClick: () => {
      regionStore.removeNode(row.id)
      message.success(t('common.deleted'))
    },
  })
}

const columns = computed((): DataTableColumns<RegionRow> => {
  void locale.value
  return [
    {
      title: t('region.nameCol'),
      key: 'name',
      minWidth: 200,
      ellipsis: { tooltip: true },
      render(row) {
        return pick(row.name, row.nameBo)
      },
    },
    {
      title: t('common.code'),
      key: 'code',
      width: 150,
    },
    {
      title: t('region.levelCol'),
      key: 'type',
      width: 110,
      render(row) {
        return h(
          NTag,
          { size: 'small', type: tagType(row.type), bordered: false },
          { default: () => typeLabel(row.type) },
        )
      },
    },
    {
      title: t('common.contactPhone'),
      key: 'contact',
      width: 140,
      ellipsis: { tooltip: true },
      render(row) {
        return row.contact ?? '—'
      },
    },
    {
      title: t('common.actions'),
      key: 'actions',
      width: 168,
      fixed: 'right',
      render(row) {
        const showDelete = true
        const editBtn = h(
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
        )
        const delBtn = h(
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
        )
        return h(
          NSpace,
          { size: 10, align: 'center', wrap: false },
          { default: () => (showDelete ? [editBtn, delBtn] : [editBtn]) },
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
  <NCard class="page-card page-card--fill" :title="t('region.pageTitle')" :bordered="false">
    <div class="base-page base-page--table">
      <div class="base-page__toolbar">
        <NInput
          v-model:value="keyword"
          clearable
          :placeholder="t('region.searchPh')"
          style="width: 16rem"
          @keyup.enter="handleSearch"
        />
        <NButton type="primary" @click="handleSearch">
          <template #icon>
            <SearchOutline />
          </template>
          {{ t('common.search') }}
        </NButton>
      </div>

      <div class="page-table-wrap">
        <NDataTable
          class="base-table"
          :columns="columns"
          :data="displayData"
          :row-key="(row) => row.id"
          :bordered="false"
          :single-line="false"
          :scroll-x="900"
          :pagination="false"
          cascade
          v-model:expanded-row-keys="expandedRowKeys"
        />
      </div>
    </div>

    <NModal
      v-model:show="modalShow"
      preset="card"
      :title="t('region.modalEditTitle')"
      style="width: 32rem"
      :mask-closable="false"
    >
      <NForm label-placement="left" label-width="96">
        <NFormItem :label="t('region.nameCol')">
          <NInput v-model:value="form.name" />
        </NFormItem>
        <NFormItem :label="t('common.code')">
          <NInput v-model:value="form.code" />
        </NFormItem>
        <NFormItem v-if="editRowType !== 'group'" :label="t('common.contactPhone')">
          <NInput v-model:value="form.contact" />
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

.base-table :deep(.n-data-table-td .n-button + .n-button) {
  margin-left: 0.25rem;
}
</style>
