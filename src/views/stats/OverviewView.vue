<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { NCard, NIcon } from 'naive-ui'
import {
  LocationOutline,
  HomeOutline,
  PeopleOutline,
  PawOutline,
  WalletOutline,
} from '@vicons/ionicons5'
import { useBaseRegionStore } from '@/stores/base/region'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBaseCowStore } from '@/stores/base/cow'
import { useStatsFundStore } from '@/stores/stats/fund'
import { useCountUp } from '@/views/screen/composables/useCountUp'

const regionStore = useBaseRegionStore()
const farmerStore = useBaseFarmerStore()
const cowStore = useBaseCowStore()
const fundStore = useStatsFundStore()

const { townshipCount, villageCount } = storeToRefs(regionStore)
const { farmers } = storeToRefs(farmerStore)
const { cows } = storeToRefs(cowStore)
const { rows: fundRows } = storeToRefs(fundStore)

const fundBalance = computed(() => fundRows.value.reduce((s, r) => s + r.amount, 0))

const { display: townshipAnim } = useCountUp(() => townshipCount.value)
const { display: villageAnim } = useCountUp(() => villageCount.value)
const { display: farmerAnim } = useCountUp(() => farmers.value.length)
const { display: cowAnim } = useCountUp(() => cows.value.length)
const { display: fundAnim } = useCountUp(() => fundBalance.value)

const metricCards = computed(() => [
  {
    key: 'township',
    label: '乡镇数',
    value: Math.round(townshipAnim.value),
    unit: '个',
    icon: LocationOutline,
    accent: '#4d8f3d',
    surface: 'linear-gradient(145deg, #f6faf3 0%, #eef5ea 100%)',
    iconBg: 'rgba(77, 143, 61, 0.14)',
  },
  {
    key: 'village',
    label: '行政村数',
    value: Math.round(villageAnim.value),
    unit: '个',
    icon: HomeOutline,
    accent: '#2a7a9c',
    surface: 'linear-gradient(145deg, #f2f8fb 0%, #e8f2f7 100%)',
    iconBg: 'rgba(42, 122, 156, 0.12)',
  },
  {
    key: 'farmer',
    label: '养殖户',
    value: Math.round(farmerAnim.value),
    unit: '户',
    icon: PeopleOutline,
    accent: '#3d7ab8',
    surface: 'linear-gradient(145deg, #f3f7fc 0%, #ebf2fa 100%)',
    iconBg: 'rgba(61, 122, 184, 0.12)',
  },
  {
    key: 'cow',
    label: '奶牛存栏',
    value: Math.round(cowAnim.value),
    unit: '头',
    icon: PawOutline,
    accent: '#b8955c',
    surface: 'linear-gradient(145deg, #faf7f0 0%, #f5efe3 100%)',
    iconBg: 'rgba(184, 149, 92, 0.14)',
  },
])

const fundFormatted = computed(() => {
  const v = Math.round(fundAnim.value * 100) / 100
  return v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
})
</script>

<template>
  <NCard class="page-card page-card--fill stats-overview" title="数据统计" :bordered="false">
    <template #header-extra>
      <span class="stats-overview__hint">汇总当前业务模块中的统计数据</span>
    </template>

    <div class="stats-overview__body">
      <div class="stats-overview__intro">
        <div class="stats-overview__intro-text">
          <span class="stats-overview__intro-kicker">统计分析</span>
          <p class="stats-overview__intro-desc">区划、养殖主体与资金流水一览，数据随各业务模块联动更新。</p>
        </div>
        <div class="stats-overview__intro-deco" aria-hidden="true" />
      </div>

      <div class="stats-overview__grid">
        <div
          v-for="m in metricCards"
          :key="m.key"
          class="stats-overview__metric"
          :style="{ background: m.surface }"
        >
          <div class="stats-overview__metric-icon" :style="{ backgroundColor: m.iconBg }">
            <NIcon :component="m.icon" :size="24" :style="{ color: m.accent }" />
          </div>
          <div class="stats-overview__metric-main">
            <span class="stats-overview__metric-label">{{ m.label }}</span>
            <div class="stats-overview__metric-value-row">
              <span class="stats-overview__metric-value">{{ m.value }}</span>
              <span class="stats-overview__metric-unit">{{ m.unit }}</span>
            </div>
          </div>
        </div>
      </div>

      <div
        class="stats-overview__fund"
        :style="{
          background:
            'linear-gradient(118deg, color-mix(in srgb, var(--theme-primary, #679d3f) 88%, #2d5016) 0%, var(--theme-primary, #679d3f) 42%, color-mix(in srgb, var(--theme-primary, #679d3f) 75%, #8fbc6a) 100%)',
        }"
      >
        <div class="stats-overview__fund-glow" aria-hidden="true" />
        <div class="stats-overview__fund-inner">
          <div class="stats-overview__fund-icon-wrap">
            <NIcon :component="WalletOutline" :size="28" class="stats-overview__fund-icon" />
          </div>
          <div class="stats-overview__fund-copy">
            <span class="stats-overview__fund-label">资金流水合计</span>
            <div class="stats-overview__fund-amount">
              <span class="stats-overview__fund-currency">¥</span>
              <span class="stats-overview__fund-number">{{ fundFormatted }}</span>
            </div>
            <span class="stats-overview__fund-sub">含补贴发放、项目支出等流水汇总</span>
          </div>
        </div>
      </div>
    </div>
  </NCard>
</template>

<style scoped>
.stats-overview__hint {
  font-size: 0.75rem;
  color: #86909c;
  font-weight: normal;
}

.stats-overview__body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 0.25rem 0 0.75rem;
}

.stats-overview__intro {
  position: relative;
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  border: 1px solid color-mix(in srgb, var(--theme-primary, #679d3f) 18%, var(--app-border, #e8eae5));
  background: linear-gradient(105deg, #ffffff 0%, color-mix(in srgb, var(--theme-primary, #679d3f) 6%, #fff) 100%);
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

.stats-overview__intro-text {
  position: relative;
  z-index: 1;
  max-width: 36rem;
}

.stats-overview__intro-kicker {
  display: inline-block;
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--theme-primary, #679d3f);
  margin-bottom: 0.35rem;
}

.stats-overview__intro-desc {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.55;
  color: #4e5969;
}

.stats-overview__intro-deco {
  position: absolute;
  right: -2rem;
  top: 50%;
  width: 10rem;
  height: 10rem;
  transform: translateY(-50%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--theme-primary, #679d3f) 22%, transparent) 0%,
    transparent 70%
  );
  pointer-events: none;
}

.stats-overview__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

@media (max-width: 72rem) {
  .stats-overview__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 40rem) {
  .stats-overview__grid {
    grid-template-columns: 1fr;
  }
}

.stats-overview__metric {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding: 1rem 1.125rem;
  border-radius: 0.75rem;
  border: 1px solid rgba(232, 234, 229, 0.95);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05);
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease;
}

.stats-overview__metric:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.08);
}

.stats-overview__metric-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.625rem;
  flex-shrink: 0;
}

.stats-overview__metric-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.stats-overview__metric-label {
  font-size: 0.8125rem;
  color: #86909c;
}

.stats-overview__metric-value-row {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
}

.stats-overview__metric-value {
  font-size: 1.625rem;
  font-weight: 700;
  color: #1d2129;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
}

.stats-overview__metric-unit {
  font-size: 0.8125rem;
  color: #86909c;
}

.stats-overview__fund {
  position: relative;
  border-radius: 0.875rem;
  padding: 1.35rem 1.5rem;
  color: #fff;
  overflow: hidden;
  box-shadow:
    0 8px 32px color-mix(in srgb, var(--theme-primary, #679d3f) 35%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.stats-overview__fund-glow {
  position: absolute;
  right: -20%;
  top: -60%;
  width: 55%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.22) 0%, transparent 62%);
  pointer-events: none;
}

.stats-overview__fund-inner {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.stats-overview__fund-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.28);
}

.stats-overview__fund-icon {
  color: #fff;
  opacity: 0.95;
}

.stats-overview__fund-copy {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.stats-overview__fund-label {
  font-size: 0.875rem;
  font-weight: 500;
  opacity: 0.92;
  letter-spacing: 0.02em;
}

.stats-overview__fund-amount {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
}

.stats-overview__fund-currency {
  font-size: 1.25rem;
  font-weight: 600;
  opacity: 0.9;
}

.stats-overview__fund-number {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.12);
}

.stats-overview__fund-sub {
  font-size: 0.75rem;
  opacity: 0.78;
  max-width: 28rem;
  line-height: 1.4;
}
</style>
