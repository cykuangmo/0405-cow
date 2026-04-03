<script setup lang="ts">
import { computed, reactive, ref, watch, h, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import QRCode from 'qrcode'
import {
  NCard,
  NButton,
  NSpace,
  NIcon,
  NDataTable,
  NInput,
  NInputNumber,
  NSelect,
  NEmpty,
  useMessage,
  type DataTableColumns,
} from 'naive-ui'
import { QrCodeOutline, DownloadOutline, ArrowBackOutline, SaveOutline } from '@vicons/ionicons5'
import { useBaseCowStore } from '@/stores/base/cow'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useMockBilingual } from '@/composables/useMockBilingual'
import { useMobileAppRoute } from '@/composables/useMobileAppRoute'

const { pick } = useMockBilingual()
const isMobileApp = useMobileAppRoute()
const route = useRoute()
const router = useRouter()
const message = useMessage()
const cowStore = useBaseCowStore()
const farmerStore = useBaseFarmerStore()
const { farmers } = storeToRefs(farmerStore)

const isSharePage = computed(() => route.name === 'trace-share')

const cowId = computed(() => String(route.params.cowId ?? ''))
const cow = computed(() => (cowId.value ? cowStore.getCowById(cowId.value) : null))

const farmerOptions = computed(() =>
  farmers.value.map((f) => ({
    label: `${pick(f.headName, f.headNameBo)}（${pick(f.villageName, f.villageNameBo)}）`,
    value: f.id,
    headName: f.headName,
    headNameBo: f.headNameBo,
  })),
)

/** 可编辑草稿（与 CowRow 业务字段一致，不含 id） */
const draft = reactive({
  farmerId: '',
  earTag: '',
  breed: '',
  sex: '母' as '母' | '公',
  ageMonths: 0,
  source: '',
  purchasePrice: 0,
  subsidyAmount: 0,
  selfPaid: 0,
  remark: '',
})

const qrDataUrl = ref('')
const shareUrl = ref('')

function fillDraftFromCow() {
  const c = cow.value
  if (!c) return
  draft.farmerId = c.farmerId
  draft.earTag = c.earTag
  draft.breed = c.breed
  draft.sex = c.sex
  draft.ageMonths = c.ageMonths
  draft.source = c.source
  draft.purchasePrice = c.purchasePrice
  draft.subsidyAmount = c.subsidyAmount
  draft.selfPaid = c.selfPaid
  draft.remark = c.remark ?? ''
}

watch(
  () => [cowId.value, cow.value?.id, cow.value?.earTag],
  () => {
    qrDataUrl.value = ''
    if (cow.value) fillDraftFromCow()
  },
  { immediate: true },
)

function refreshShareUrl() {
  if (!cowId.value || typeof window === 'undefined') return
  const b = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const path = b ? `${b}/trace/share/${cowId.value}` : `/trace/share/${cowId.value}`
  shareUrl.value = `${window.location.origin}${path}`
}

onMounted(() => {
  refreshShareUrl()
})

watch(cowId, () => {
  refreshShareUrl()
  qrDataUrl.value = ''
})

function saveArchive() {
  if (!cow.value || !cowId.value) return
  if (!draft.farmerId) {
    message.warning('请选择所属养殖户')
    return
  }
  if (!draft.earTag.trim() || !draft.breed.trim()) {
    message.warning('请填写耳标号与品种')
    return
  }
  const fr = farmers.value.find((f) => f.id === draft.farmerId)
  if (!fr) {
    message.warning('养殖户不存在')
    return
  }
  cowStore.updateCow(cowId.value, {
    farmerId: draft.farmerId,
    farmerName: fr.headName,
    farmerNameBo: fr.headNameBo,
    earTag: draft.earTag.trim(),
    breed: draft.breed.trim(),
    sex: draft.sex,
    ageMonths: Number(draft.ageMonths) || 0,
    source: draft.source.trim(),
    purchasePrice: Number(draft.purchasePrice) || 0,
    subsidyAmount: Number(draft.subsidyAmount) || 0,
    selfPaid: Number(draft.selfPaid) || 0,
    remark: draft.remark.trim() || undefined,
  })
  message.success('档案已保存')
}

async function generateQr() {
  refreshShareUrl()
  const url = shareUrl.value
  if (!url) {
    message.warning('无法生成链接')
    return
  }
  try {
    qrDataUrl.value = await QRCode.toDataURL(url, {
      width: 260,
      margin: 2,
      color: { dark: '#1a1a1a', light: '#ffffff' },
    })
    message.success('已生成二维码，手机扫描可打开本基础档案页')
  } catch {
    message.error('生成失败')
  }
}

function downloadQr() {
  if (!qrDataUrl.value) return
  const a = document.createElement('a')
  a.href = qrDataUrl.value
  a.download = `cow-archive-${draft.earTag || cowId.value}.png`
  a.click()
}

type FieldRow = { key: string; label: string; kind: 'text' | 'number' | 'farmer' | 'sex' }

const fieldRows: FieldRow[] = [
  { key: 'earTag', label: '耳标号', kind: 'text' },
  { key: 'farmerId', label: '所属养殖户', kind: 'farmer' },
  { key: 'breed', label: '品种', kind: 'text' },
  { key: 'sex', label: '性别', kind: 'sex' },
  { key: 'ageMonths', label: '月龄', kind: 'number' },
  { key: 'source', label: '来源', kind: 'text' },
  { key: 'purchasePrice', label: '采购价（元）', kind: 'number' },
  { key: 'subsidyAmount', label: '补贴额（元）', kind: 'number' },
  { key: 'selfPaid', label: '自付（元）', kind: 'number' },
  { key: 'remark', label: '备注', kind: 'text' },
]

const tableData = computed(() => fieldRows)

const columns: DataTableColumns<FieldRow> = [
  { title: '字段', key: 'label', width: 140 },
  {
    title: '内容',
    key: 'value',
    render(row) {
      if (row.kind === 'farmer') {
        return h(NSelect, {
          value: draft.farmerId,
          options: farmerOptions.value,
          placeholder: '请选择养殖户',
          filterable: true,
          style: { width: '100%', maxWidth: '420px' },
          onUpdateValue: (v: string) => {
            draft.farmerId = v
          },
        })
      }
      if (row.kind === 'sex') {
        return h(NSelect, {
          value: draft.sex,
          options: [
            { label: '母', value: '母' },
            { label: '公', value: '公' },
          ],
          style: { width: '120px' },
          onUpdateValue: (v: '母' | '公') => {
            draft.sex = v
          },
        })
      }
      if (row.kind === 'number') {
        const k = row.key as 'ageMonths' | 'purchasePrice' | 'subsidyAmount' | 'selfPaid'
        return h(NInputNumber, {
          value: draft[k],
          min: 0,
          style: { width: '100%', maxWidth: '280px' },
          onUpdateValue: (v: number | null) => {
            draft[k] = v ?? 0
          },
        })
      }
      const k = row.key as 'earTag' | 'breed' | 'source' | 'remark'
      return h(NInput, {
        value: draft[k],
        type: row.key === 'remark' ? 'textarea' : 'text',
        rows: row.key === 'remark' ? 2 : undefined,
        placeholder: `请输入${row.label}`,
        style: { width: '100%', maxWidth: '480px' },
        onUpdateValue: (v: string) => {
          if (k === 'remark') draft.remark = v
          else if (k === 'earTag') draft.earTag = v
          else if (k === 'breed') draft.breed = v
          else draft.source = v
        },
      })
    },
  },
]

function goBackToTraceManage() {
  void router.push({ name: isMobileApp.value ? 'mobile-app-trace-manage' : 'trace-manage' })
}
</script>

<template>
  <div class="trace-archive" :class="{ 'trace-archive--share': isSharePage }">
    <div v-if="isSharePage" class="trace-archive__share-bar">
      <NButton quaternary circle @click="router.push('/login')">
        <template #icon>
          <NIcon :component="ArrowBackOutline" />
        </template>
      </NButton>
      <span class="trace-archive__share-title">基础档案</span>
    </div>

    <div v-else class="trace-archive__toolbar">
      <NButton quaternary @click="goBackToTraceManage">
        <template #icon>
          <NIcon :component="ArrowBackOutline" />
        </template>
        返回溯源管理
      </NButton>
    </div>

    <NEmpty v-if="!cow" description="未找到该档案" />

    <template v-else>
      <NCard :bordered="false" class="page-card trace-archive__card" title="基础档案">
        <template #header-extra>
          <NButton type="primary" @click="saveArchive">
            <template #icon>
              <NIcon :component="SaveOutline" />
            </template>
            保存
          </NButton>
        </template>

        <NDataTable
          :columns="columns"
          :data="tableData"
          :bordered="true"
          size="small"
          :single-line="false"
          :row-key="(r: FieldRow) => r.key"
        />

        <div class="trace-archive__qr-block">
          <NButton type="primary" size="large" @click="generateQr">
            <template #icon>
              <NIcon :component="QrCodeOutline" />
            </template>
            生成二维码
          </NButton>
          <p class="trace-archive__qr-tip">
            扫描后打开本页（公开链接）。手机请使用与电脑可互通的局域网地址访问站点。
          </p>
          <div v-if="qrDataUrl" class="trace-archive__qr">
            <img :src="qrDataUrl" width="260" height="260" alt="二维码" />
            <NSpace style="margin-top: 12px">
              <NButton :icon="DownloadOutline" @click="downloadQr">下载 PNG</NButton>
            </NSpace>
          </div>
        </div>
      </NCard>
    </template>
  </div>
</template>

<style scoped>
.trace-archive {
  padding: 0 0 24px;
}
.trace-archive--share {
  max-width: 720px;
  margin: 0 auto;
  padding: 12px 12px 32px;
}
.trace-archive__share-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}
.trace-archive__share-title {
  font-weight: 600;
  font-size: 16px;
}
.trace-archive__toolbar {
  margin-bottom: 12px;
}
.trace-archive__card {
  margin-bottom: 16px;
}
.trace-archive__qr-block {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--n-divider-color);
}
.trace-archive__qr-tip {
  margin: 10px 0 0;
  font-size: 13px;
  color: #888;
  line-height: 1.5;
}
.trace-archive__qr {
  margin-top: 16px;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
  display: inline-block;
}
.trace-archive__qr img {
  display: block;
  border-radius: 4px;
}
</style>
