<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const props = withDefaults(
  defineProps<{
    /** footer：整页底栏（全宽轨道）；inline：地图下方紧凑条 */
    variant?: 'footer' | 'inline'
  }>(),
  { variant: 'footer' },
)

const { t } = useI18n()
const route = useRoute()

const screenTabs = computed(() => [
  { path: '/screen/overview', label: t('screenChrome.tabOverview'), key: 'overview' as const },
  { path: '/screen/breeding', label: t('screenChrome.tabBreeding'), key: 'breeding' as const },
  { path: '/screen/fund', label: t('screenChrome.tabFund'), key: 'fund' as const },
])

const activePath = computed(() => route.path)
</script>

<template>
  <nav class="screen-dock" :class="[`screen-dock--${variant}`]" aria-label="大屏切换">
    <div class="screen-dock__rail" aria-hidden="true">
      <span class="screen-dock__rail-line screen-dock__rail-line--top" />
      <span class="screen-dock__rail-line screen-dock__rail-line--glow" />
      <span class="screen-dock__rail-dots" />
    </div>

    <div class="screen-dock__inner">
      <span class="screen-dock__cap screen-dock__cap--left" aria-hidden="true" />
      <div class="screen-dock__btns">
        <RouterLink
          v-for="(tab, idx) in screenTabs"
          :key="tab.path"
          :to="tab.path"
          class="screen-dock__btn"
          :class="{
            'screen-dock__btn--active': activePath === tab.path,
            [`screen-dock__btn--${tab.key}`]: true,
          }"
        >
          <span class="screen-dock__btn-scan" aria-hidden="true" />
          <span class="screen-dock__btn-shape" aria-hidden="true" />
          <span class="screen-dock__btn-edge" aria-hidden="true" />
          <span class="screen-dock__btn-body">
            <span class="screen-dock__idx" aria-hidden="true">{{ String(idx + 1).padStart(2, '0') }}</span>
            <span class="screen-dock__btn-label">{{ tab.label }}</span>
          </span>
        </RouterLink>
      </div>
      <span class="screen-dock__cap screen-dock__cap--right" aria-hidden="true" />
    </div>

    <div class="screen-dock__floor" aria-hidden="true" />
  </nav>
</template>

<style scoped>
.screen-dock {
  --dock-cy: rgba(0, 229, 255, 0.55);
  --dock-cy-soft: rgba(0, 229, 255, 0.22);
  --dock-em: rgba(0, 255, 157, 0.45);
  --dock-gold: #ffcc00;
  --dock-gold-dim: rgba(255, 204, 0, 0.6);

  position: relative;
  z-index: 6;
  flex-shrink: 0;
  width: 100%;
}

.screen-dock--footer {
  padding: 0.55rem 0.65rem 0.72rem;
}

.screen-dock--inline {
  padding: 0.35rem 0.35rem 0.42rem;
}

.screen-dock__rail {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 5px;
  pointer-events: none;
  overflow: hidden;
}

.screen-dock__rail-line--top {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--dock-cy-soft) 12%,
    rgba(0, 229, 255, 0.55) 50%,
    var(--dock-cy-soft) 88%,
    transparent 100%
  );
  opacity: 1;
}

.screen-dock__rail-line--glow {
  position: absolute;
  left: 8%;
  right: 8%;
  top: 0;
  height: 100%;
  background: linear-gradient(90deg, transparent, var(--dock-em), rgba(0, 229, 255, 0.5), var(--dock-em), transparent);
  filter: blur(8px);
  opacity: 0.65;
  animation: dockPulse 3.2s ease-in-out infinite;
}

@keyframes dockPulse {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 0.95;
  }
}

.screen-dock__rail-dots {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  transform: translateY(-50%);
  background: repeating-linear-gradient(
    90deg,
    rgba(0, 229, 255, 0.35) 0 2px,
    transparent 2px 10px
  );
  opacity: 0.35;
  mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent);
}

.screen-dock__inner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  max-width: min(96vw, 78rem);
  margin: 0 auto;
  padding: 0.58rem 1.1rem 0.62rem;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(0, 36, 48, 0.92), rgba(0, 8, 14, 0.94));
  border: 1px solid rgba(0, 229, 255, 0.38);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.35) inset,
    0 -16px 48px rgba(0, 229, 255, 0.12),
    0 0 60px rgba(0, 229, 255, 0.08),
    0 12px 40px rgba(0, 0, 0, 0.55),
    inset 0 1px 0 rgba(0, 229, 255, 0.22),
    inset 0 -2px 0 rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(16px);
}

.screen-dock__cap {
  flex: 1;
  min-width: 0.5rem;
  max-width: 2.5rem;
  height: 2px;
  background: linear-gradient(90deg, transparent, rgba(0, 229, 255, 0.45));
  opacity: 0.95;
  box-shadow: 0 0 12px rgba(0, 229, 255, 0.25);
}

.screen-dock__cap--right {
  background: linear-gradient(270deg, transparent, rgba(0, 229, 255, 0.45));
}

.screen-dock__btns {
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  justify-content: center;
  flex: 1 1 auto;
  min-width: 0;
  gap: 0.65rem 0.85rem;
}

.screen-dock__btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  max-width: none;
  padding: 0.55rem 1.25rem 0.6rem;
  text-decoration: none;
  color: inherit;
  font-size: clamp(0.78rem, 1.05vw, 0.92rem);
  font-weight: 800;
  letter-spacing: 0.24em;
  color: rgba(185, 248, 236, 0.82);
  transition:
    color 0.22s,
    filter 0.22s,
    transform 0.18s;
}

.screen-dock--inline .screen-dock__inner {
  max-width: min(98%, 56rem);
  padding: 0.42rem 0.85rem 0.48rem;
}

.screen-dock--inline .screen-dock__btn {
  flex: 1 1 auto;
  min-width: 6rem;
  padding: 0.4rem 1.1rem 0.46rem;
  font-size: 0.74rem;
  letter-spacing: 0.18em;
}

.screen-dock__btn-shape {
  position: absolute;
  inset: 0;
  background: linear-gradient(168deg, rgba(0, 56, 70, 0.97), rgba(0, 16, 26, 0.94));
  border: 1px solid rgba(0, 229, 255, 0.42);
  clip-path: polygon(5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%, 0 50%);
  box-shadow:
    inset 0 1px 0 rgba(0, 229, 255, 0.2),
    inset 0 -1px 0 rgba(0, 0, 0, 0.35),
    0 4px 14px rgba(0, 0, 0, 0.5),
    0 0 20px rgba(0, 229, 255, 0.06);
  z-index: 0;
  transition:
    border-color 0.22s,
    box-shadow 0.22s,
    background 0.22s;
}

.screen-dock__btn-edge {
  position: absolute;
  left: 0;
  top: 12%;
  bottom: 12%;
  width: 3px;
  background: linear-gradient(180deg, transparent, rgba(0, 229, 255, 0.85), transparent);
  opacity: 0.65;
  z-index: 1;
  pointer-events: none;
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.35);
}

.screen-dock__btn-scan {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 38%,
    rgba(0, 229, 255, 0.22) 50%,
    transparent 62%
  );
  background-size: 200% 100%;
  animation: dockScan 4.2s linear infinite;
  opacity: 0;
  clip-path: polygon(5% 0, 95% 0, 100% 50%, 95% 100%, 5% 100%, 0 50%);
}

.screen-dock__btn:hover .screen-dock__btn-scan {
  opacity: 1;
}

@keyframes dockScan {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: -100% 0;
  }
}

.screen-dock__btn-body {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.16rem;
}

.screen-dock__idx {
  font-variant-numeric: tabular-nums;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: rgba(0, 229, 255, 0.55);
  line-height: 1;
  text-shadow: 0 0 8px rgba(0, 229, 255, 0.35);
}

.screen-dock__btn-label {
  line-height: 1.2;
  white-space: nowrap;
}

.screen-dock__btn:hover {
  color: #fff;
  transform: translateY(-2px);
}

.screen-dock__btn:hover .screen-dock__btn-shape {
  border-color: rgba(0, 229, 255, 0.75);
  box-shadow:
    inset 0 1px 0 rgba(0, 229, 255, 0.28),
    0 0 32px rgba(0, 229, 255, 0.22),
    0 0 48px rgba(0, 255, 157, 0.08),
    0 10px 28px rgba(0, 0, 0, 0.55);
}

.screen-dock__btn--active .screen-dock__btn-shape {
  border-color: rgba(255, 220, 80, 0.85);
  background: linear-gradient(168deg, rgba(0, 62, 68, 0.99), rgba(28, 48, 22, 0.94));
  box-shadow:
    inset 0 0 36px rgba(255, 204, 0, 0.2),
    0 0 36px rgba(255, 204, 0, 0.35),
    0 0 56px rgba(255, 200, 80, 0.15),
    0 0 24px rgba(0, 229, 255, 0.12);
}

.screen-dock__btn--active {
  color: #ffe566;
  text-shadow:
    0 0 20px rgba(255, 204, 0, 0.65),
    0 0 40px rgba(255, 180, 0, 0.25);
}

.screen-dock__btn--active .screen-dock__idx {
  color: rgba(255, 230, 140, 0.9);
  text-shadow: 0 0 12px rgba(255, 204, 0, 0.5);
}

.screen-dock__btn--breeding.screen-dock__btn--active .screen-dock__btn-shape {
  border-color: rgba(0, 255, 180, 0.75);
  box-shadow:
    inset 0 0 32px rgba(0, 255, 157, 0.16),
    0 0 36px rgba(0, 255, 157, 0.38),
    0 0 48px rgba(0, 229, 255, 0.12);
}

.screen-dock__btn--breeding.screen-dock__btn--active {
  color: #9effd0;
  text-shadow:
    0 0 20px rgba(0, 255, 157, 0.55),
    0 0 36px rgba(0, 229, 255, 0.2);
}

.screen-dock__btn--breeding.screen-dock__btn--active .screen-dock__idx {
  color: rgba(140, 255, 200, 0.95);
  text-shadow: 0 0 12px rgba(0, 255, 157, 0.45);
}

.screen-dock__btn--fund.screen-dock__btn--active .screen-dock__btn-shape {
  border-color: rgba(255, 200, 120, 0.8);
  box-shadow:
    inset 0 0 28px rgba(255, 180, 80, 0.12),
    0 0 32px rgba(255, 190, 100, 0.35);
}

.screen-dock__floor {
  position: absolute;
  left: 5%;
  right: 5%;
  bottom: 0.12rem;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(0, 229, 255, 0.35),
    var(--dock-em),
    rgba(0, 229, 255, 0.45),
    var(--dock-em),
    rgba(0, 229, 255, 0.35),
    transparent
  );
  opacity: 0.75;
  pointer-events: none;
  filter: drop-shadow(0 0 6px rgba(0, 229, 255, 0.4));
}

.screen-dock--inline .screen-dock__floor {
  bottom: 0.05rem;
}

@media (max-width: 36rem) {
  .screen-dock__btns {
    flex-wrap: wrap;
  }

  .screen-dock__btn {
    flex: 1 1 calc(50% - 0.5rem);
    min-width: 8rem;
  }
}
</style>
