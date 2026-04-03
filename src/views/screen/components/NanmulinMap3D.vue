<script setup lang="ts">
/**
 * 南木林县示意地图：CSS 透视 + SVG 分区，用于大屏中心占位（非测绘级）。
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 乡镇名称 → 热力值（如存栏数），用于分区着色 */
    heatMap?: Record<string, number>
    /** 高亮强调色：overview | breeding | fund */
    accent?: 'overview' | 'breeding' | 'fund'
  }>(),
  {
    heatMap: () => ({}),
    accent: 'overview',
  },
)

const emit = defineEmits<{
  regionClick: [name: string]
}>()

const accentRgb = computed(() => {
  if (props.accent === 'breeding') return '52, 211, 153'
  if (props.accent === 'fund') return '251, 191, 36'
  return '34, 211, 238'
})

interface MapRegion {
  id: string
  label: string
  /** SVG path in viewBox 0 0 520 380 */
  d: string
}

const regions: MapRegion[] = [
  {
    id: 'r1',
    label: '东郊镇',
    d: 'M 120 88 L 248 72 L 268 168 L 195 198 L 98 165 Z',
  },
  {
    id: 'r2',
    label: '西河镇',
    d: 'M 255 78 L 402 95 L 418 205 L 278 188 L 268 168 Z',
  },
  {
    id: 'r3',
    label: '北坝乡',
    d: 'M 95 175 L 195 205 L 248 285 L 88 298 L 62 220 Z',
  },
  {
    id: 'r4',
    label: '南木林镇',
    d: 'M 208 200 L 285 195 L 395 218 L 368 312 L 255 298 Z',
  },
  {
    id: 'r5',
    label: '艾玛乡',
    d: 'M 405 108 L 468 125 L 455 228 L 425 218 Z',
  },
]

const maxHeat = computed(() => {
  const vals = Object.values(props.heatMap)
  if (!vals.length) return 1
  return Math.max(...vals, 1)
})

function heatFor(label: string): number {
  const v = props.heatMap[label]
  if (v == null) return 0.2
  return 0.25 + (v / maxHeat.value) * 0.75
}

function onRegion(label: string) {
  emit('regionClick', label)
}

const labelPos: Record<string, { l: string; t: string }> = {
  东郊镇: { l: '32%', t: '28%' },
  西河镇: { l: '58%', t: '26%' },
  北坝乡: { l: '28%', t: '58%' },
  南木林镇: { l: '48%', t: '52%' },
  艾玛乡: { l: '78%', t: '32%' },
}

function labelStyle(reg: MapRegion) {
  const p = labelPos[reg.label] ?? { l: '50%', t: '50%' }
  return { left: p.l, top: p.t }
}
</script>

<template>
  <div class="nm-map" :class="`nm-map--${accent}`">
    <div class="nm-map__stage">
      <div class="nm-map__plate">
        <div class="nm-map__grid-floor" aria-hidden="true" />
        <div class="nm-map__svg-wrap">
          <svg class="nm-map__svg" viewBox="0 0 520 380" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="nm-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.2" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="nm-county-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="rgba(15, 118, 110, 0.55)" />
                <stop offset="55%" stop-color="rgba(6, 78, 59, 0.72)" />
                <stop offset="100%" stop-color="rgba(4, 47, 46, 0.88)" />
              </linearGradient>
            </defs>

            <!-- 底层阴影（伪厚度） -->
            <g opacity="0.5" transform="translate(10 18)">
              <path
                fill="#020617"
                d="M 52 95 Q 168 42 288 58 L 448 88 Q 485 155 472 248 L 420 318 Q 260 352 118 328 L 58 248 Q 38 168 52 95 Z"
              />
            </g>

            <g filter="url(#nm-glow)" class="nm-map__land">
              <path
                fill="url(#nm-county-fill)"
                stroke="rgba(94, 234, 212, 0.55)"
                stroke-width="1.8"
                class="nm-map__outline"
                d="M 52 95 Q 168 42 288 58 L 448 88 Q 485 155 472 248 L 420 318 Q 260 352 118 328 L 58 248 Q 38 168 52 95 Z"
              />
              <path
                v-for="reg in regions"
                :key="reg.id"
                :d="reg.d"
                class="nm-map__region"
                :style="{
                  fill: `rgba(${accentRgb}, ${heatFor(reg.label) * 0.35})`,
                  stroke: `rgba(${accentRgb}, ${0.35 + heatFor(reg.label) * 0.35})`,
                }"
                @click="onRegion(reg.label)"
              />
            </g>
          </svg>

          <!-- 浮动标注 -->
          <button
            v-for="reg in regions"
            :key="`lb-${reg.id}`"
            type="button"
            class="nm-map__label"
            :style="labelStyle(reg)"
            @click="onRegion(reg.label)"
          >
            {{ reg.label }}
          </button>
        </div>

        <div class="nm-map__badge">
          <span class="nm-map__badge-title">南木林县</span>
          <span class="nm-map__badge-sub">三维示意 · 分区可点选</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nm-map {
  height: 100%;
  min-height: 220px;
  display: flex;
  align-items: stretch;
  justify-content: center;
  padding: 0.25rem;
}

.nm-map__stage {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 1400px;
  perspective-origin: 50% 42%;
}

.nm-map__plate {
  position: relative;
  width: 100%;
  max-width: min(100%, 720px);
  height: 100%;
  max-height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(56deg) rotateZ(-10deg) scale(1.02);
  animation: nm-float 7s ease-in-out infinite;
}

@keyframes nm-float {
  0%,
  100% {
    transform: rotateX(56deg) rotateZ(-10deg) scale(1.02) translateY(0);
  }
  50% {
    transform: rotateX(54deg) rotateZ(-9deg) scale(1.03) translateY(-6px);
  }
}

.nm-map__grid-floor {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: -4%;
  height: 42%;
  border-radius: 12px;
  background-image:
    linear-gradient(rgba(34, 211, 238, 0.12) 1px, transparent 1px),
    linear-gradient(90deg, rgba(34, 211, 238, 0.12) 1px, transparent 1px);
  background-size: 22px 22px;
  transform: rotateX(90deg) translateZ(-40px);
  opacity: 0.55;
  pointer-events: none;
  mask-image: radial-gradient(ellipse 70% 80% at 50% 0%, black 20%, transparent 75%);
}

.nm-map__svg-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 22px 36px rgba(0, 0, 0, 0.45));
}

.nm-map__svg {
  width: 100%;
  height: 100%;
  display: block;
}

.nm-map__region {
  stroke-width: 1.2;
  cursor: pointer;
  transition:
    filter 0.2s ease,
    opacity 0.2s ease;
}

.nm-map__region:hover {
  filter: brightness(1.25);
}

.nm-map__label {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 0.12rem 0.4rem;
  border-radius: 4px;
  border: 1px solid rgba(94, 234, 212, 0.35);
  background: rgba(15, 23, 42, 0.72);
  color: #e0f2fe;
  font-size: 0.65rem;
  letter-spacing: 0.06em;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s,
    box-shadow 0.2s;
}

.nm-map__label:hover {
  background: rgba(8, 47, 73, 0.9);
  box-shadow: 0 0 14px rgba(34, 211, 238, 0.35);
}

.nm-map__badge {
  position: absolute;
  left: 50%;
  bottom: -2%;
  transform: translateX(-50%) rotateX(-56deg) rotateZ(10deg);
  text-align: center;
  pointer-events: none;
  z-index: 2;
}

.nm-map__badge-title {
  display: block;
  font-size: clamp(1rem, 2.2vw, 1.35rem);
  font-weight: 800;
  letter-spacing: 0.28em;
  color: #fef9c3;
  text-shadow:
    0 0 20px rgba(34, 211, 238, 0.55),
    0 2px 8px rgba(0, 0, 0, 0.6);
}

.nm-map__badge-sub {
  display: block;
  margin-top: 0.2rem;
  font-size: 0.65rem;
  color: rgba(165, 243, 252, 0.75);
  letter-spacing: 0.12em;
}

.nm-map--breeding .nm-map__outline {
  stroke: rgba(52, 211, 153, 0.55);
}

.nm-map--fund .nm-map__outline {
  stroke: rgba(251, 191, 36, 0.55);
}
</style>
