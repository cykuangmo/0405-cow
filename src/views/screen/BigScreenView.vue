<script setup lang="ts">
import './registerEcharts'
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import type { DataTableColumns } from 'naive-ui'
import VChart from 'vue-echarts'
import { useBaseCowStore } from '@/stores/base/cow'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBaseRegionStore } from '@/stores/base/region'
import { useBreedingMilkStore } from '@/stores/breeding/milk'
import { useBreedingImmunityStore } from '@/stores/breeding/immunity'
import { useStatsFundStore } from '@/stores/stats/fund'
import { useSystemLogStore } from '@/stores/system/log'
import { useProcessTaskStore } from '@/stores/process/task'
import KpiCard from './components/KpiCard.vue'
import ScreenPanel from './components/ScreenPanel.vue'
import ScrollBoard, { type ScrollItem } from './components/ScrollBoard.vue'
import DetailDialog, { type DetailSection } from './components/DetailDialog.vue'
import ScreenMapSlot from './components/ScreenMapSlot.vue'

const cowStore = useBaseCowStore()
const farmerStore = useBaseFarmerStore()
const regionStore = useBaseRegionStore()
const milkStore = useBreedingMilkStore()
const immunityStore = useBreedingImmunityStore()
const fundStore = useStatsFundStore()
const logStore = useSystemLogStore()
const taskStore = useProcessTaskStore()

const { cows } = storeToRefs(cowStore)
const { farmers } = storeToRefs(farmerStore)
const { townshipCount, villageCount } = storeToRefs(regionStore)
const { rows: milkRows } = storeToRefs(milkStore)
const { rows: immunityRows } = storeToRefs(immunityStore)
const { rows: fundRows } = storeToRefs(fundStore)
const { rows: logRows } = storeToRefs(logStore)
const { rows: taskRows } = storeToRefs(taskStore)

const fundTotal = computed(() => fundRows.value.reduce((s, r) => s + r.amount, 0))

/** 数据集中最近一日的产奶合计（演示） */
const latestDayMilkKg = computed(() => {
  const rows = milkRows.value
  if (!rows.length) return 0
  const dates = [...new Set(rows.map((r) => r.recordDate))].sort()
  const last = dates[dates.length - 1]!
  return rows.filter((r) => r.recordDate === last).reduce((s, r) => s + r.dailyKg, 0)
})

const farmerTownshipMap = computed(() => {
  const m = new Map<string, number>()
  for (const f of farmers.value) {
    const t = f.townshipName || '未知'
    m.set(t, (m.get(t) ?? 0) + 1)
  }
  return m
})

const cowTownshipMap = computed(() => {
  const idToTown = new Map(farmers.value.map((f) => [f.id, f.townshipName]))
  const m = new Map<string, number>()
  for (const c of cows.value) {
    const t = idToTown.get(c.farmerId) ?? '未知'
    m.set(t, (m.get(t) ?? 0) + 1)
  }
  return m
})

const townshipKeysSorted = computed(() => {
  const keys = [...new Set([...cowTownshipMap.value.keys(), ...farmerTownshipMap.value.keys()])]
  keys.sort((a, b) => (cowTownshipMap.value.get(b) ?? 0) - (cowTownshipMap.value.get(a) ?? 0))
  return keys.slice(0, 12)
})

const farmerBarEntries = computed(() =>
  [...farmerTownshipMap.value.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10),
)

const breedAgg = computed(() => {
  const m = new Map<string, number>()
  for (const c of cows.value) {
    const b = c.breed || '其他'
    m.set(b, (m.get(b) ?? 0) + 1)
  }
  return [...m.entries()].map(([name, value]) => ({ name, value }))
})

const milkByDate = computed(() => {
  const m = new Map<string, number>()
  for (const r of milkRows.value) {
    m.set(r.recordDate, (m.get(r.recordDate) ?? 0) + r.dailyKg)
  }
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
})

const immunityByVaccine = computed(() => {
  const m = new Map<string, number>()
  for (const r of immunityRows.value) {
    const k = r.vaccineName.replace(/\s+/g, ' ').trim()
    m.set(k, (m.get(k) ?? 0) + 1)
  }
  return [...m.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
})

const scrollItems = computed<ScrollItem[]>(() => {
  const logs = [...logRows.value]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 24)
    .map((r) => ({
      tag: '日志',
      text: `${r.module} · ${r.action}${r.operator ? `（${r.operator}）` : ''}`,
      meta: r.createdAt,
    }))
  const tasks = taskRows.value.slice(0, 20).map((t) => ({
    tag: '任务',
    text: `${t.title}`,
    meta: `${t.status} · ${t.dueDate}`,
  }))
  return [...logs, ...tasks]
})

const anim = { animationDuration: 1100, animationEasing: 'cubicOut' as const }

const chartPalette = ['#22d3ee', '#38bdf8', '#a78bfa', '#fbbf24', '#34d399', '#f472b6', '#94a3b8']

const optBreedRose = computed(() => ({
  ...anim,
  color: chartPalette,
  tooltip: { trigger: 'item', textStyle: { color: '#e2e8f0' }, backgroundColor: 'rgba(15,23,42,0.92)' },
  legend: { bottom: 0, textStyle: { color: '#94a3b8', fontSize: 11 } },
  series: [
    {
      name: '品种',
      type: 'pie',
      radius: [28, 108],
      center: ['50%', '46%'],
      roseType: 'area',
      itemStyle: { borderRadius: 6 },
      label: { color: '#cbd5e1' },
      data: breedAgg.value.map((d) => ({ name: d.name, value: d.value })),
    },
  ],
}))

const optMilkLine = computed(() => ({
  ...anim,
  color: ['#22d3ee'],
  tooltip: { trigger: 'axis', textStyle: { color: '#e2e8f0' }, backgroundColor: 'rgba(15,23,42,0.92)' },
  grid: { left: '2%', right: '2%', bottom: '2%', top: '10%', containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: milkByDate.value.map(([d]) => d.slice(5)),
    axisLabel: { color: '#94a3b8', fontSize: 10, rotate: 35 },
    axisLine: { lineStyle: { color: 'rgba(148,163,184,0.35)' } },
  },
  yAxis: {
    type: 'value',
    axisLabel: { color: '#94a3b8', fontSize: 10 },
    splitLine: { lineStyle: { color: 'rgba(51,65,85,0.45)' } },
  },
  series: [
    {
      name: '日产奶(kg)',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(34,211,238,0.45)' },
            { offset: 1, color: 'rgba(34,211,238,0.02)' },
          ],
        },
      },
      lineStyle: { width: 2 },
      data: milkByDate.value.map(([, v]) => Number(v.toFixed(1))),
    },
  ],
}))

const optImmunityBar = computed(() => ({
  ...anim,
  color: chartPalette,
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, textStyle: { color: '#e2e8f0' }, backgroundColor: 'rgba(15,23,42,0.92)' },
  grid: { left: '2%', right: '8%', bottom: '2%', top: '2%', containLabel: true },
  xAxis: { type: 'value', axisLabel: { color: '#94a3b8', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(51,65,85,0.45)' } } },
  yAxis: {
    type: 'category',
    data: immunityByVaccine.value.map((d) => (d.name.length > 10 ? `${d.name.slice(0, 10)}…` : d.name)),
    axisLabel: { color: '#94a3b8', fontSize: 10 },
    axisLine: { show: false },
  },
  series: [{ type: 'bar', data: immunityByVaccine.value.map((d) => d.value), itemStyle: { borderRadius: [0, 4, 4, 0] } }],
}))

/* --- 详情弹窗 --- */
const detailShow = ref(false)
const detailTitle = ref('')
const detailSections = ref<DetailSection[] | undefined>(undefined)
const detailColumns = ref<DataTableColumns<Record<string, unknown>> | undefined>(undefined)
const detailData = ref<Record<string, unknown>[] | undefined>(undefined)

function openDetail(payload: {
  title: string
  sections?: DetailSection[]
  columns?: DataTableColumns<Record<string, unknown>>
  data?: Record<string, unknown>[]
}) {
  detailTitle.value = payload.title
  detailSections.value = payload.sections
  detailColumns.value = payload.sections?.length ? undefined : payload.columns
  detailData.value = payload.sections?.length ? undefined : payload.data
  detailShow.value = true
}

function onBreedClick(e: any) {
  const name = e.name ?? e?.data?.name
  if (!name) return
  const list = cows.value.filter((c) => (c.breed || '其他') === name)
  const columns: DataTableColumns<Record<string, unknown>> = [
    { title: '耳标号', key: 'earTag', ellipsis: { tooltip: true } },
    { title: '品种', key: 'breed', width: 100 },
    { title: '性别', key: 'sex', width: 60 },
    { title: '月龄', key: 'ageMonths', width: 70 },
    { title: '养殖户', key: 'farmerName', ellipsis: { tooltip: true } },
  ]
  openDetail({
    title: `品种「${name}」奶牛明细`,
    columns,
    data: list.map((r) => ({ ...r })) as Record<string, unknown>[],
  })
}

function onMilkLineClick(e: any) {
  const idx = typeof e.dataIndex === 'number' ? e.dataIndex : -1
  const pair = idx >= 0 ? milkByDate.value[idx] : undefined
  if (!pair) return
  const [dateStr] = pair
  const rows = milkRows.value.filter((r) => r.recordDate === dateStr)
  const columns: DataTableColumns<Record<string, unknown>> = [
    { title: '耳标号', key: 'earTag', ellipsis: { tooltip: true } },
    { title: '日产奶(kg)', key: 'dailyKg', width: 110 },
    { title: '泌乳阶段', key: 'period', width: 110 },
    { title: '日期', key: 'recordDate', width: 120 },
  ]
  openDetail({
    title: `产奶明细 · ${dateStr}`,
    columns,
    data: rows.map((r) => ({ ...r })) as Record<string, unknown>[],
  })
}

function onImmunityBarClick(e: any) {
  const idx = typeof e.dataIndex === 'number' ? e.dataIndex : -1
  const item = idx >= 0 ? immunityByVaccine.value[idx] : undefined
  if (!item) return
  const vaccine = item.name
  const rows = immunityRows.value.filter((r) => r.vaccineName.replace(/\s+/g, ' ').trim() === vaccine)
  const columns: DataTableColumns<Record<string, unknown>> = [
    { title: '耳标号', key: 'earTag', ellipsis: { tooltip: true } },
    { title: '疫苗', key: 'vaccineName', ellipsis: { tooltip: true } },
    { title: '批次', key: 'batchNo', width: 110 },
    { title: '注射日', key: 'injectDate', width: 110 },
    { title: '下次', key: 'nextDate', width: 110 },
  ]
  openDetail({
    title: `免疫记录 · ${vaccine}`,
    columns,
    data: rows.map((r) => ({ ...r })) as Record<string, unknown>[],
  })
}

</script>

<template>
  <div class="big-screen">
    <div class="big-screen__kpi-strip">
      <KpiCard variant="strip" label="在档奶牛" :target="cows.length" unit="头" />
      <KpiCard variant="strip" label="登记养殖户" :target="farmers.length" unit="户" />
      <KpiCard variant="strip" label="覆盖乡镇" :target="townshipCount" unit="个" />
      <KpiCard variant="strip" label="覆盖行政村" :target="villageCount" unit="个" />
      <KpiCard
        variant="strip"
        label="日产奶量"
        :target="latestDayMilkKg"
        unit="kg"
        :decimals="1"
        sub="最近统计日汇总"
      />
      <KpiCard
        variant="strip"
        label="资金流动"
        :target="fundTotal"
        unit="元"
        :decimals="0"
        sub="收支代数和"
      />
    </div>
    <div class="big-screen__cols">
      <aside class="big-screen__col big-screen__col--side big-screen__col--scroll">
        <ScreenPanel variant="side" title="牛群品种分布" hint="南丁格尔玫瑰">
          <div class="big-screen__panel-chart big-screen__panel-chart--loose">
            <VChart class="big-screen__chart" :option="optBreedRose" autoresize @click="onBreedClick" />
          </div>
        </ScreenPanel>
        <ScreenPanel variant="side" title="产奶趋势" hint="按日汇总(kg)">
          <div class="big-screen__panel-chart big-screen__panel-chart--loose">
            <VChart class="big-screen__chart" :option="optMilkLine" autoresize @click="onMilkLineClick" />
          </div>
        </ScreenPanel>
      </aside>

      <main class="big-screen__col big-screen__col--map">
        <ScreenMapSlot />
      </main>

      <aside class="big-screen__col big-screen__col--side big-screen__col--scroll">
        <ScreenPanel variant="side" title="免疫剂次" hint="按疫苗名称">
          <div class="big-screen__panel-chart big-screen__panel-chart--loose">
            <VChart class="big-screen__chart" :option="optImmunityBar" autoresize @click="onImmunityBarClick" />
          </div>
        </ScreenPanel>
        <ScreenPanel variant="side" title="运行动态" hint="日志与任务">
          <div class="big-screen__scroll-wrap big-screen__scroll-wrap--loose">
            <ScrollBoard :items="scrollItems" />
          </div>
        </ScreenPanel>
      </aside>
    </div>

    <DetailDialog
      v-model:show="detailShow"
      :title="detailTitle"
      :sections="detailSections"
      :columns="detailColumns"
      :data="detailData"
    />
  </div>
</template>

<style scoped>
.big-screen {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
  max-width: none;
  margin: 0;
}

.big-screen__kpi-strip {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 0.32rem;
  align-items: stretch;
}

@media (max-width: 72rem) {
  .big-screen__kpi-strip {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 40rem) {
  .big-screen__kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.big-screen__cols {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 2.25fr) minmax(0, 1.05fr);
  gap: 0.48rem;
  align-items: stretch;
}

@media (max-width: 90rem) {
  .big-screen__cols {
    grid-template-columns: 1fr;
    min-height: auto;
    overflow-y: auto;
  }
}

.big-screen__col {
  display: flex;
  flex-direction: column;
  gap: 0.48rem;
  min-width: 0;
  min-height: 0;
}

.big-screen__col--scroll {
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 2px;
}

.big-screen__col--scroll .sp {
  flex: 1 1 0;
  min-height: 0;
}

.big-screen__col--map {
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.big-screen__panel-chart {
  flex: 1;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.big-screen__panel-chart--loose {
  flex: 1;
  min-height: clamp(13rem, 32vh, 22rem);
}

.big-screen__scroll-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.big-screen__scroll-wrap--loose {
  flex: 1;
  min-height: clamp(13rem, 32vh, 22rem);
}

.big-screen__chart {
  flex: 1;
  min-height: 0;
  width: 100%;
}
</style>
