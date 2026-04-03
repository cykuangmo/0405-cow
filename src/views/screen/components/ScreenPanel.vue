<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    hint?: string
    variant?: 'side' | 'center'
  }>(),
  { variant: 'side' },
)
</script>

<template>
  <section class="sp" :class="[`sp--${variant}`]">
    <span
      v-for="p in ['tl', 'tr', 'bl', 'br'] as const"
      :key="p"
      class="sp__corner"
      :class="`sp__corner--${p}`"
      aria-hidden="true"
    />

    <header class="sp__head">
      <div class="sp__head-bg" aria-hidden="true">
        <span class="sp__chevron" />
        <span class="sp__head-gradient" />
      </div>
      <div class="sp__head-row">
        <span class="sp__icon-dot" aria-hidden="true" />
        <span class="sp__title">{{ title }}</span>
        <span v-if="hint" class="sp__hint">{{ hint }}</span>
      </div>
    </header>

    <div class="sp__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.sp {
  --sp-cyan: rgba(0, 229, 255, 0.55);
  --sp-green: rgba(0, 255, 157, 0.4);
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-radius: 2px;
  padding: 0.45rem 0.55rem 0.5rem;
  overflow: hidden;
  background: rgba(0, 20, 26, 0.55);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 229, 255, 0.2);
  box-shadow:
    0 0 24px rgba(0, 229, 255, 0.06),
    inset 0 0 48px rgba(0, 30, 36, 0.25);
}

.sp--center {
  border-color: rgba(0, 255, 157, 0.22);
  box-shadow:
    0 0 32px rgba(0, 255, 157, 0.08),
    inset 0 0 56px rgba(0, 40, 32, 0.2);
}

.sp__corner {
  position: absolute;
  width: 10px;
  height: 10px;
  z-index: 3;
  pointer-events: none;
  border-color: var(--sp-cyan);
  box-sizing: border-box;
  filter: drop-shadow(0 0 4px rgba(0, 229, 255, 0.5));
}

.sp__corner--tl {
  top: 0;
  left: 0;
  border-top: 2px solid;
  border-left: 2px solid;
}
.sp__corner--tr {
  top: 0;
  right: 0;
  border-top: 2px solid;
  border-right: 2px solid;
}
.sp__corner--bl {
  bottom: 0;
  left: 0;
  border-bottom: 2px solid;
  border-left: 2px solid;
}
.sp__corner--br {
  bottom: 0;
  right: 0;
  border-bottom: 2px solid;
  border-right: 2px solid;
}

.sp--center .sp__corner {
  border-color: var(--sp-green);
  filter: drop-shadow(0 0 4px rgba(0, 255, 157, 0.4));
}

.sp__head {
  position: relative;
  z-index: 1;
  margin: -0.15rem -0.25rem 0.4rem -0.25rem;
  min-height: 1.85rem;
}

.sp__head-bg {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  pointer-events: none;
}

.sp__chevron {
  width: 0;
  height: 0;
  margin-top: 0.15rem;
  margin-left: 0.1rem;
  border-style: solid;
  border-width: 10px 0 10px 14px;
  border-color: transparent transparent transparent rgba(0, 229, 255, 0.75);
  filter: drop-shadow(0 0 6px rgba(0, 229, 255, 0.5));
  flex-shrink: 0;
}

.sp--center .sp__chevron {
  border-left-color: rgba(0, 255, 157, 0.75);
  filter: drop-shadow(0 0 6px rgba(0, 255, 157, 0.45));
}

.sp__head-gradient {
  flex: 1;
  margin-left: -2px;
  background: linear-gradient(
    90deg,
    rgba(0, 229, 255, 0.22) 0%,
    rgba(0, 229, 255, 0.06) 35%,
    rgba(0, 255, 157, 0.04) 70%,
    transparent 100%
  );
  clip-path: polygon(0 0, 100% 0, 98% 100%, 0 100%);
  border-bottom: 1px solid rgba(0, 229, 255, 0.2);
}

.sp--center .sp__head-gradient {
  background: linear-gradient(
    90deg,
    rgba(0, 255, 157, 0.18) 0%,
    rgba(0, 229, 255, 0.06) 50%,
    transparent 100%
  );
  border-bottom-color: rgba(0, 255, 157, 0.18);
}

.sp__head-row {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem 0.6rem;
  padding: 0.2rem 0.35rem 0.15rem 1.65rem;
}

.sp__icon-dot {
  position: absolute;
  left: 1.15rem;
  top: 50%;
  transform: translateY(-50%);
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--sp-cyan);
  box-shadow: 0 0 10px rgba(0, 229, 255, 0.85);
  animation: spDotPulse 2.2s ease-in-out infinite;
}

.sp--center .sp__icon-dot {
  background: var(--sp-green);
  box-shadow: 0 0 10px rgba(0, 255, 157, 0.75);
}

@keyframes spDotPulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}

.sp__title {
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #e0fffa;
  text-shadow: 0 0 12px rgba(0, 229, 255, 0.25);
}

.sp__hint {
  font-size: 0.6rem;
  color: rgba(160, 220, 210, 0.45);
  letter-spacing: 0.04em;
}

.sp__body {
  position: relative;
  z-index: 1;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
</style>
