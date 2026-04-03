<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <div class="screen-map-slot" role="region" :aria-label="t('screenChrome.mapPlaceholder')">
    <span class="screen-map-slot__corner screen-map-slot__corner--tl" aria-hidden="true" />
    <span class="screen-map-slot__corner screen-map-slot__corner--tr" aria-hidden="true" />
    <span class="screen-map-slot__corner screen-map-slot__corner--bl" aria-hidden="true" />
    <span class="screen-map-slot__corner screen-map-slot__corner--br" aria-hidden="true" />
    <div class="screen-map-slot__scan" aria-hidden="true" />
    <div class="screen-map-slot__inner">
      <div class="screen-map-slot__grid" aria-hidden="true" />
      <div class="screen-map-slot__ring" aria-hidden="true" />
      <p class="screen-map-slot__title">{{ t('screenChrome.mapPlaceholder') }}</p>
      <p class="screen-map-slot__sub">{{ t('screenChrome.mapPlaceholderSub') }}</p>
    </div>
  </div>
</template>

<style scoped>
.screen-map-slot {
  --slot-cyan: rgba(0, 242, 255, 0.55);
  --slot-green: rgba(0, 255, 157, 0.35);
  position: relative;
  flex: 1;
  min-height: 0;
  border: 1px solid rgba(0, 242, 255, 0.22);
  border-radius: 4px;
  background: rgba(0, 18, 24, 0.45);
  backdrop-filter: blur(12px);
  box-shadow:
    0 0 40px rgba(0, 242, 255, 0.08),
    inset 0 0 80px rgba(0, 40, 50, 0.35);
  overflow: hidden;
}

.screen-map-slot__corner {
  position: absolute;
  width: 18px;
  height: 18px;
  z-index: 3;
  pointer-events: none;
  border-color: var(--slot-cyan);
  box-sizing: border-box;
  filter: drop-shadow(0 0 6px rgba(0, 242, 255, 0.6));
}

.screen-map-slot__corner--tl {
  top: 0;
  left: 0;
  border-top: 2px solid;
  border-left: 2px solid;
}
.screen-map-slot__corner--tr {
  top: 0;
  right: 0;
  border-top: 2px solid;
  border-right: 2px solid;
}
.screen-map-slot__corner--bl {
  bottom: 0;
  left: 0;
  border-bottom: 2px solid;
  border-left: 2px solid;
}
.screen-map-slot__corner--br {
  bottom: 0;
  right: 0;
  border-bottom: 2px solid;
  border-right: 2px solid;
}

.screen-map-slot__scan {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--slot-cyan), transparent);
  opacity: 0.7;
  animation: mapSlotScan 4.5s ease-in-out infinite;
  z-index: 2;
  pointer-events: none;
}

@keyframes mapSlotScan {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }
  50% {
    transform: translateY(min(60vh, 420px));
    opacity: 0.85;
  }
}

.screen-map-slot__inner {
  position: relative;
  z-index: 1;
  height: 100%;
  min-height: clamp(14rem, 32vh, 22rem);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
}

.screen-map-slot__grid {
  position: absolute;
  inset: 8%;
  background-image:
    linear-gradient(rgba(0, 242, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 242, 255, 0.06) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse 65% 55% at 50% 45%, black 0%, transparent 72%);
  pointer-events: none;
}

.screen-map-slot__ring {
  position: absolute;
  width: min(42vw, 280px);
  height: min(42vw, 280px);
  border: 1px solid rgba(0, 255, 157, 0.2);
  border-radius: 50%;
  box-shadow:
    0 0 24px rgba(0, 242, 255, 0.15),
    inset 0 0 40px rgba(0, 242, 255, 0.04);
  pointer-events: none;
  animation: mapSlotRing 8s ease-in-out infinite;
}

@keyframes mapSlotRing {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.6;
  }
  50% {
    transform: scale(1.04);
    opacity: 1;
  }
}

.screen-map-slot__title {
  position: relative;
  z-index: 2;
  margin: 0;
  font-size: clamp(0.85rem, 1.2vw, 1rem);
  font-weight: 600;
  letter-spacing: 0.35em;
  color: rgba(224, 255, 252, 0.88);
  text-shadow:
    0 0 20px rgba(0, 242, 255, 0.45),
    0 0 40px rgba(0, 255, 157, 0.15);
}

.screen-map-slot__sub {
  position: relative;
  z-index: 2;
  margin: 0;
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  color: rgba(148, 220, 210, 0.55);
}
</style>
