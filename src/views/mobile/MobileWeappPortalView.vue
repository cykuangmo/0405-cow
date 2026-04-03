<script setup lang="ts">
import { computed, type Component } from 'vue'
import { useRouter } from 'vue-router'
import { NIcon } from 'naive-ui'
import {
  PawOutline,
  QrCodeOutline,
  BarChartOutline,
  LocationOutline,
  PeopleOutline,
  MedicalOutline,
  BriefcaseOutline,
  SettingsOutline,
  HomeOutline,
  PhonePortraitOutline,
} from '@vicons/ionicons5'
import { useI18n } from 'vue-i18n'
import { useBaseCowStore } from '@/stores/base/cow'
import { useBaseFarmerStore } from '@/stores/base/farmer'
import { useBaseRegionStore } from '@/stores/base/region'

const { t } = useI18n()
const router = useRouter()
const cowStore = useBaseCowStore()
const farmerStore = useBaseFarmerStore()
const regionStore = useBaseRegionStore()

const cowCount = computed(() => cowStore.cows.length)
const farmerCount = computed(() => farmerStore.farmers.length)
const villageCount = computed(() => regionStore.villageCount)

type Tile = { path: string; titleKey: string; icon: Component; accent?: boolean }

const highlightTiles: Tile[] = [
  { path: '/base/cow', titleKey: 'menu.baseCow', icon: PawOutline, accent: true },
  { path: '/trace/manage', titleKey: 'menu.traceManage', icon: QrCodeOutline, accent: true },
  { path: '/stats/overview', titleKey: 'menu.statsOverview', icon: BarChartOutline, accent: true },
]

const baseTiles: Tile[] = [
  { path: '/base/region', titleKey: 'menu.baseRegion', icon: LocationOutline },
  { path: '/base/farmer', titleKey: 'menu.baseFarmer', icon: PeopleOutline },
  { path: '/base/cow', titleKey: 'menu.baseCow', icon: PawOutline },
]

const breedingTiles: Tile[] = [
  { path: '/breeding/eliminate', titleKey: 'menu.breedingEliminate', icon: MedicalOutline },
  { path: '/breeding/castration', titleKey: 'menu.breedingCastration', icon: MedicalOutline },
  { path: '/breeding/immunity', titleKey: 'menu.breedingImmunity', icon: MedicalOutline },
  { path: '/breeding/mating', titleKey: 'menu.breedingMating', icon: MedicalOutline },
  { path: '/breeding/milk', titleKey: 'menu.breedingMilk', icon: MedicalOutline },
]

const projectTiles: Tile[] = [
  { path: '/project/task', titleKey: 'menu.projectTaskIndicator', icon: BriefcaseOutline },
  { path: '/project/farmer', titleKey: 'menu.projectFarmerApply', icon: BriefcaseOutline },
  { path: '/project/purchase', titleKey: 'menu.projectPurchaseAccept', icon: BriefcaseOutline },
  { path: '/project/fund', titleKey: 'menu.projectFundPayout', icon: BriefcaseOutline },
  { path: '/project/progress', titleKey: 'menu.projectProgressAlert', icon: BriefcaseOutline },
  { path: '/project/notice', titleKey: 'menu.projectPublicNotice', icon: BriefcaseOutline },
]

const moreTiles: Tile[] = [
  { path: '/dashboard', titleKey: 'menu.dashboard', icon: HomeOutline },
  { path: '/stats/fund', titleKey: 'menu.statsFund', icon: BarChartOutline },
  { path: '/stats/report', titleKey: 'menu.statsReport', icon: BarChartOutline },
  { path: '/system/user', titleKey: 'menu.systemUser', icon: SettingsOutline },
  { path: '/system/role', titleKey: 'menu.systemRole', icon: SettingsOutline },
  { path: '/system/log', titleKey: 'menu.systemLog', icon: SettingsOutline },
]

function go(path: string) {
  const p = path.startsWith('/') ? path : `/${path}`
  void router.push(`/mobile/app${p}`)
}

function goDesktop() {
  void router.push('/dashboard')
}
</script>

<template>
  <div class="weapp">
    <div class="weapp__status" aria-hidden="true">
          <span class="weapp__time">9:41</span>
          <span class="weapp__signals">
            <span class="weapp__dot" />
            <span class="weapp__wifi" />
            <span class="weapp__battery" />
          </span>
        </div>

        <header class="weapp__nav">
          <button type="button" class="weapp__nav-back" @click="goDesktop">
            {{ t('mobilePortal.navBack') }}
          </button>
          <div class="weapp__nav-title-wrap">
            <span class="weapp__nav-title">{{ t('layout.appTitle') }}</span>
            <span class="weapp__nav-sub">{{ t('mobilePortal.navSub') }}</span>
          </div>
          <span class="weapp__nav-more" aria-hidden="true">···</span>
        </header>

        <main class="weapp__main">
          <section class="weapp__hero">
            <p class="weapp__hero-tag">
              <NIcon :component="PhonePortraitOutline" :size="14" class="weapp__hero-tag-icon" />
              {{ t('mobilePortal.heroTag') }}
            </p>
            <h1 class="weapp__hero-title">{{ t('mobilePortal.heroTitle') }}</h1>
            <p class="weapp__hero-desc">{{ t('mobilePortal.heroDesc') }}</p>
            <div class="weapp__kpis">
              <div class="weapp__kpi">
                <span class="weapp__kpi-num">{{ cowCount }}</span>
                <span class="weapp__kpi-label">{{ t('mobilePortal.kpiCow') }}</span>
              </div>
              <div class="weapp__kpi">
                <span class="weapp__kpi-num">{{ farmerCount }}</span>
                <span class="weapp__kpi-label">{{ t('mobilePortal.kpiFarmer') }}</span>
              </div>
              <div class="weapp__kpi">
                <span class="weapp__kpi-num">{{ villageCount }}</span>
                <span class="weapp__kpi-label">{{ t('mobilePortal.kpiVillage') }}</span>
              </div>
            </div>
          </section>

          <section class="weapp__section">
            <h2 class="weapp__section-title">{{ t('mobilePortal.sectionHighlight') }}</h2>
            <div class="weapp__highlight-grid">
              <button
                v-for="item in highlightTiles"
                :key="item.path + '-hi'"
                type="button"
                class="weapp__highlight-card"
                @click="go(item.path)"
              >
                <span class="weapp__highlight-icon" :class="{ 'weapp__highlight-icon--accent': item.accent }">
                  <NIcon :component="item.icon" :size="22" />
                </span>
                <span class="weapp__highlight-label">{{ t(item.titleKey) }}</span>
              </button>
            </div>
          </section>

          <section class="weapp__section">
            <h2 class="weapp__section-title">{{ t('menu.baseGroup') }}</h2>
            <div class="weapp__grid weapp__grid--3">
              <button
                v-for="item in baseTiles"
                :key="item.path + '-b'"
                type="button"
                class="weapp__tile"
                @click="go(item.path)"
              >
                <span class="weapp__tile-icon"><NIcon :component="item.icon" :size="22" /></span>
                <span class="weapp__tile-label">{{ t(item.titleKey) }}</span>
              </button>
            </div>
          </section>

          <section class="weapp__section">
            <h2 class="weapp__section-title">{{ t('menu.breedingGroup') }}</h2>
            <div class="weapp__grid weapp__grid--3">
              <button
                v-for="item in breedingTiles"
                :key="item.path + '-br'"
                type="button"
                class="weapp__tile"
                @click="go(item.path)"
              >
                <span class="weapp__tile-icon"><NIcon :component="item.icon" :size="22" /></span>
                <span class="weapp__tile-label">{{ t(item.titleKey) }}</span>
              </button>
            </div>
          </section>

          <section class="weapp__section">
            <h2 class="weapp__section-title">{{ t('menu.projectGroup') }}</h2>
            <div class="weapp__grid weapp__grid--3">
              <button
                v-for="item in projectTiles"
                :key="item.path + '-p'"
                type="button"
                class="weapp__tile"
                @click="go(item.path)"
              >
                <span class="weapp__tile-icon"><NIcon :component="item.icon" :size="22" /></span>
                <span class="weapp__tile-label">{{ t(item.titleKey) }}</span>
              </button>
            </div>
          </section>

          <section class="weapp__section">
            <h2 class="weapp__section-title">{{ t('mobilePortal.sectionMore') }}</h2>
            <div class="weapp__grid weapp__grid--3">
              <button
                v-for="item in moreTiles"
                :key="item.path + '-m'"
                type="button"
                class="weapp__tile"
                @click="go(item.path)"
              >
                <span class="weapp__tile-icon"><NIcon :component="item.icon" :size="22" /></span>
                <span class="weapp__tile-label">{{ t(item.titleKey) }}</span>
              </button>
            </div>
          </section>

          <p class="weapp__foot-note">{{ t('mobilePortal.footNote') }}</p>
        </main>

        <footer class="weapp__tabbar">
          <button type="button" class="weapp__tab weapp__tab--on">
            <NIcon :component="HomeOutline" :size="22" />
            <span>{{ t('mobilePortal.tabHome') }}</span>
          </button>
          <button type="button" class="weapp__tab" @click="goDesktop">
            <NIcon :component="SettingsOutline" :size="22" />
            <span>{{ t('mobilePortal.tabPc') }}</span>
          </button>
        </footer>
  </div>
</template>

<style scoped>
.weapp__hero {
  background: linear-gradient(145deg, var(--wx-green) 0%, var(--wx-green-dark) 100%);
  color: #fff;
  border-radius: 12px;
  padding: 16px 16px 18px;
  margin-bottom: 14px;
  box-shadow: 0 8px 24px rgba(7, 193, 96, 0.28);
}
.weapp__hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  font-size: 12px;
  opacity: 0.95;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 10px;
  border-radius: 999px;
}
.weapp__hero-tag-icon {
  flex-shrink: 0;
}
.weapp__hero-title {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.weapp__hero-desc {
  margin: 0 0 14px;
  font-size: 13px;
  opacity: 0.92;
  line-height: 1.45;
}
.weapp__kpis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.weapp__kpi {
  background: rgba(255, 255, 255, 0.18);
  border-radius: 10px;
  padding: 10px 8px;
  text-align: center;
}
.weapp__kpi-num {
  display: block;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.1;
}
.weapp__kpi-label {
  display: block;
  font-size: 11px;
  opacity: 0.9;
  margin-top: 4px;
}

.weapp__section {
  margin-bottom: 14px;
}
.weapp__section-title {
  margin: 0 0 10px 4px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.weapp__highlight-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.weapp__highlight-card {
  border: none;
  cursor: pointer;
  background: #fff;
  border-radius: 12px;
  padding: 14px 8px;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.12s ease;
}
.weapp__highlight-card:active {
  transform: scale(0.98);
}
.weapp__highlight-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  margin: 0 auto 8px;
  border-radius: 12px;
  background: rgba(7, 193, 96, 0.12);
  color: var(--wx-green);
}
.weapp__highlight-icon--accent {
  background: rgba(7, 193, 96, 0.18);
}
.weapp__highlight-label {
  display: block;
  font-size: 12px;
  font-weight: 500;
  color: #333;
  line-height: 1.3;
}

.weapp__grid {
  display: grid;
  gap: 10px;
}
.weapp__grid--3 {
  grid-template-columns: repeat(3, 1fr);
}
.weapp__tile {
  border: none;
  cursor: pointer;
  background: #fff;
  border-radius: 10px;
  padding: 12px 6px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  min-height: 76px;
  transition: transform 0.12s ease;
}
.weapp__tile:active {
  transform: scale(0.97);
}
.weapp__tile-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--wx-green);
  margin-bottom: 6px;
  opacity: 0.9;
}
.weapp__tile-label {
  display: block;
  font-size: 11px;
  color: #333;
  line-height: 1.25;
}

.weapp__foot-note {
  margin: 8px 4px 0;
  font-size: 11px;
  color: var(--wx-sub);
  line-height: 1.5;
}
</style>
