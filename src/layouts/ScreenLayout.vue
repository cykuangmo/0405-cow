<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ScreenDock from '@/views/screen/components/ScreenDock.vue'

const { t, locale } = useI18n()
const router = useRouter()
const clock = ref('')
const weekday = ref('')

let timer: ReturnType<typeof setInterval> | undefined

function updateClock() {
  const loc = locale.value === 'bo' ? 'bo-CN' : 'zh-CN'
  const now = new Date()
  clock.value = now.toLocaleString(loc, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  weekday.value = now.toLocaleDateString(loc, { weekday: 'long' })
}

function goBack() {
  void router.push('/dashboard')
}

onMounted(() => {
  updateClock()
  timer = setInterval(updateClock, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="screen-root">
    <header class="screen-head">
      <span class="screen-head__beam screen-head__beam--tl" aria-hidden="true" />
      <span class="screen-head__beam screen-head__beam--tr" aria-hidden="true" />

      <div class="screen-head__left">
        <div class="screen-head__clock-box">
          <span class="screen-head__clock-pulse" aria-hidden="true" />
          <span class="screen-head__weekday">{{ weekday }}</span>
          <span class="screen-head__clock">{{ clock }}</span>
        </div>
        <span class="screen-head__line screen-head__line--from-left" aria-hidden="true" />
      </div>

      <div class="screen-head__center">
        <div class="screen-head__trap" aria-hidden="true" />
        <div class="screen-head__trap-glow" aria-hidden="true" />
        <div class="screen-head__bracket screen-head__bracket--l" aria-hidden="true" />
        <div class="screen-head__bracket screen-head__bracket--r" aria-hidden="true" />
        <div class="screen-head__title-wrap">
          <h1 class="screen-head__title">{{ t('screenChrome.title') }}</h1>
          <span class="screen-head__tag">{{ t('screenChrome.tag') }}</span>
        </div>
        <p class="screen-head__subtitle">{{ t('screenChrome.subtitle') }}</p>
      </div>

      <div class="screen-head__right">
        <span class="screen-head__line screen-head__line--from-right" aria-hidden="true" />
        <button type="button" class="screen-head__back" @click="goBack">
          {{ t('screenChrome.backToApp') }}
        </button>
      </div>
    </header>

    <main class="screen-main">
      <RouterView :key="locale" />
    </main>

    <footer class="screen-foot">
      <div class="screen-foot__vignette" aria-hidden="true" />
      <ScreenDock variant="footer" />
    </footer>
  </div>
</template>

<style scoped>
/* —— 赛博大屏：青霓虹 + 荧光绿点缀 + 金激活 —— */
.screen-root {
  --cy: #00e5ff;
  --cy-dim: rgba(0, 229, 255, 0.45);
  --em: #00ff9d;
  --em-dim: rgba(0, 255, 157, 0.35);
  --gold: #ffcc00;
  --gold-dim: rgba(255, 204, 0, 0.55);
  --bg-deep: #020810;
  --bg-panel: rgba(0, 24, 28, 0.72);
  --text: #e8fffc;

  height: 100vh;
  max-height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  color: var(--text);
  background:
    radial-gradient(ellipse 100% 70% at 50% -15%, rgba(0, 229, 255, 0.09), transparent 50%),
    radial-gradient(ellipse 60% 40% at 80% 60%, rgba(0, 255, 157, 0.04), transparent 45%),
    linear-gradient(180deg, #020810 0%, #051018 38%, #02060c 100%);
}

.screen-root::before {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(0, 229, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 229, 255, 0.04) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(ellipse 75% 65% at 50% 35%, black 15%, transparent 70%);
  opacity: 0.55;
  z-index: 0;
}

/* —— 顶栏：左时间 / 中梯形标题 / 右返回 —— */
.screen-head {
  position: relative;
  z-index: 4;
  flex-shrink: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 0.5rem 1rem;
  min-height: 3.55rem;
  padding: 0.45rem 0.85rem 0.55rem;
  border-bottom: 1px solid rgba(0, 229, 255, 0.22);
  box-shadow:
    0 4px 28px rgba(0, 0, 0, 0.5),
    0 1px 0 rgba(0, 255, 157, 0.06) inset;
  background: linear-gradient(180deg, rgba(0, 32, 42, 0.35) 0%, transparent 100%);
}

.screen-head__beam {
  position: absolute;
  top: 0;
  width: 1px;
  height: 100%;
  background: linear-gradient(180deg, rgba(0, 229, 255, 0.5), transparent 65%);
  opacity: 0.5;
  pointer-events: none;
}

.screen-head__beam--tl {
  left: 4%;
}

.screen-head__beam--tr {
  right: 4%;
}

.screen-head::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(0, 229, 255, 0.15) 20%,
    rgba(0, 255, 157, 0.35) 50%,
    rgba(0, 229, 255, 0.15) 80%,
    transparent
  );
  opacity: 0.85;
  pointer-events: none;
}

.screen-head__left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.screen-head__clock-box {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.08rem;
  padding: 0.28rem 0.72rem 0.3rem;
  background: linear-gradient(145deg, rgba(0, 36, 46, 0.9), rgba(0, 16, 24, 0.88));
  backdrop-filter: blur(12px);
  border: 1px solid rgba(0, 229, 255, 0.32);
  box-shadow:
    0 0 20px rgba(0, 229, 255, 0.14),
    inset 0 0 24px rgba(0, 50, 58, 0.4),
    inset 0 1px 0 rgba(0, 229, 255, 0.1);
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 100%, 10px 100%);
}

.screen-head__clock-pulse {
  position: absolute;
  top: 0.35rem;
  right: 0.5rem;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #7dffb8, rgba(0, 229, 255, 0.85));
  box-shadow: 0 0 10px rgba(0, 255, 157, 0.55);
  animation: clockPulse 2.2s ease-in-out infinite;
}

@keyframes clockPulse {
  0%,
  100% {
    opacity: 0.85;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.08);
  }
}

.screen-head__weekday {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  color: var(--em-dim);
}

.screen-head__clock {
  font-variant-numeric: tabular-nums;
  font-size: 0.78rem;
  font-weight: 600;
  color: rgba(232, 255, 252, 0.92);
  text-shadow: 0 0 12px rgba(0, 229, 255, 0.35);
  white-space: nowrap;
}

.screen-head__line {
  flex: 1;
  height: 1px;
  max-width: 100%;
  background: linear-gradient(90deg, var(--cy-dim), transparent);
  opacity: 0.65;
}

.screen-head__line--from-right {
  background: linear-gradient(270deg, var(--cy-dim), transparent);
}

.screen-head__center {
  position: relative;
  text-align: center;
  padding: 0 1.15rem;
  max-width: min(58vw, 40rem);
}

.screen-head__trap {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: calc(100% + 3.25rem);
  height: calc(100% + 1.45rem);
  background: linear-gradient(
    180deg,
    rgba(0, 229, 255, 0.1) 0%,
    rgba(0, 28, 38, 0.62) 42%,
    rgba(0, 14, 22, 0.48) 100%
  );
  border: 1px solid rgba(0, 229, 255, 0.32);
  box-shadow:
    0 0 36px rgba(0, 229, 255, 0.18),
    inset 0 0 48px rgba(0, 229, 255, 0.05);
  clip-path: polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%);
  z-index: 0;
  pointer-events: none;
}

.screen-head__trap-glow {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -52%);
  width: calc(100% + 2rem);
  height: 40%;
  max-height: 2.2rem;
  background: radial-gradient(ellipse 80% 100% at 50% 0%, rgba(0, 255, 157, 0.12), transparent 70%);
  z-index: 0;
  pointer-events: none;
}

.screen-head__bracket {
  position: absolute;
  top: 50%;
  width: 6px;
  height: 62%;
  max-height: 2rem;
  transform: translateY(-50%);
  border: 1px solid rgba(0, 229, 255, 0.4);
  border-radius: 1px;
  z-index: 1;
  pointer-events: none;
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.2);
}

.screen-head__bracket--l {
  left: 0.15rem;
  border-right: none;
}

.screen-head__bracket--r {
  right: 0.15rem;
  border-left: none;
}

.screen-head__title-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.screen-head__title {
  margin: 0;
  font-size: clamp(1.02rem, 2.05vw, 1.52rem);
  font-weight: 800;
  letter-spacing: 0.24em;
  line-height: 1.18;
  background: linear-gradient(180deg, #f0fffc 0%, #9ee8dc 45%, #5fd4c8 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  filter: drop-shadow(0 0 18px rgba(0, 229, 255, 0.45)) drop-shadow(0 0 36px rgba(0, 255, 157, 0.12));
}

.screen-head__tag {
  font-size: 0.62rem;
  padding: 0.14rem 0.48rem;
  border: 1px solid var(--gold-dim);
  color: var(--gold);
  letter-spacing: 0.18em;
  clip-path: polygon(8% 0, 100% 0, 92% 100%, 0 100%);
  background: linear-gradient(165deg, rgba(255, 204, 0, 0.14), rgba(255, 180, 0, 0.04));
  box-shadow:
    0 0 14px rgba(255, 204, 0, 0.15),
    inset 0 1px 0 rgba(255, 240, 200, 0.2);
}

.screen-head__subtitle {
  position: relative;
  z-index: 1;
  margin: 0.22rem 0 0;
  font-size: 0.62rem;
  color: rgba(160, 220, 210, 0.52);
  letter-spacing: 0.1em;
  line-height: 1.35;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.screen-head__right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  min-width: 0;
}

.screen-head__back {
  position: relative;
  cursor: pointer;
  padding: 0.34rem 0.95rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #bfffea;
  background: linear-gradient(165deg, rgba(0, 42, 52, 0.88), rgba(0, 20, 28, 0.85));
  clip-path: polygon(10% 0, 100% 0, 90% 100%, 0 100%);
  border: 1px solid rgba(0, 229, 255, 0.38);
  box-shadow:
    0 0 20px rgba(0, 229, 255, 0.14),
    inset 0 1px 0 rgba(0, 229, 255, 0.1);
  transition:
    color 0.2s,
    box-shadow 0.2s,
    border-color 0.2s,
    transform 0.18s;
}

.screen-head__back:hover {
  color: #fff;
  border-color: var(--em-dim);
  box-shadow:
    0 0 26px rgba(0, 255, 157, 0.22),
    inset 0 0 20px rgba(0, 255, 157, 0.06);
  transform: translateY(-1px);
}

.screen-main {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  padding: 0.32rem 0.55rem 0.28rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* —— 底栏：场景切换（玻璃轨道） —— */
.screen-foot {
  position: relative;
  z-index: 5;
  flex-shrink: 0;
  margin-top: auto;
  border-top: 1px solid rgba(0, 229, 255, 0.12);
  background: linear-gradient(0deg, rgba(0, 12, 18, 0.92) 0%, rgba(0, 18, 26, 0.55) 55%, transparent 100%);
  box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.35);
}

.screen-foot__vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse 70% 120% at 50% 100%, rgba(0, 229, 255, 0.06), transparent 55%);
}

@media (max-width: 56rem) {
  .screen-head {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto;
  }

  .screen-head__left,
  .screen-head__right {
    justify-content: center;
  }

  .screen-head__line {
    display: none;
  }

  .screen-head__subtitle {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
}
</style>
