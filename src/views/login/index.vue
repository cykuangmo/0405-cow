<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { NButton, useMessage } from 'naive-ui'
import LanguageSwitch from '@/components/LanguageSwitch.vue'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()
const { t } = useI18n()

type LoginMode = 'account' | 'sms'

const mode = ref<LoginMode>('sms')
const loading = ref(false)

/** 账号登录 */
const username = ref('')
const password = ref('')

/** 验证码登录 */
const phone = ref('')
const smsCode = ref('')
const countdown = ref(0)
let countdownTimer: ReturnType<typeof setInterval> | null = null

const sendCodeLabel = computed(() =>
  countdown.value > 0 ? t('login.sendCodeCountdown', { n: countdown.value }) : t('login.sendCode'),
)

function clearCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

function sendSmsCode() {
  if (countdown.value > 0) return
  const p = phone.value.trim()
  if (!/^1\d{10}$/.test(p)) {
    message.warning(t('login.msgInvalidPhone'))
    return
  }
  countdown.value = 60
  countdownTimer = setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0) clearCountdown()
  }, 1000)
  message.success(t('login.msgSmsSent'))
}

onUnmounted(() => {
  clearCountdown()
})

async function handleLogin() {
  if (mode.value === 'account') {
    if (!username.value.trim() || !password.value) {
      message.warning(t('login.msgNeedAccount'))
      return
    }
  } else {
    const p = phone.value.trim()
    if (!/^1\d{10}$/.test(p)) {
      message.warning(t('login.msgInvalidPhone'))
      return
    }
    if (!smsCode.value.trim()) {
      message.warning(t('login.msgNeedSms'))
      return
    }
  }

  loading.value = true
  try {
    authStore.login()
    await router.push('/dashboard')
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <div class="login-page flex min-h-screen w-full">
    <div class="absolute right-6 top-6 z-20">
      <LanguageSwitch variant="dark" />
    </div>

    <!-- 左侧背景（约 70%） -->
    <div class="login-page__hero relative min-h-screen min-w-0 flex-[7] max-lg:hidden">
      <img src="/login-bg.png" alt="" class="absolute inset-0 h-full w-full object-cover" />
      <div class="login-page__hero-scrim" aria-hidden="true" />
    </div>

    <!-- 右侧登录区（约 30%） -->
    <aside class="login-page__panel relative flex min-h-screen w-full min-w-0 flex-[3] flex-col px-10 py-12 max-lg:flex-1 max-lg:px-8">
      <div class="login-page__panel-glow" aria-hidden="true" />
      <div class="relative z-[1] flex flex-1 flex-col justify-center text-white">
        <header class="login-page__header mb-10">
          <h1 class="login-page__title m-0 text-xl font-semibold leading-snug tracking-wide">
            {{ t('login.title') }}
          </h1>
        </header>

        <!-- Tab -->
        <div class="mb-8 flex gap-8 border-b border-white/15">
          <button
            type="button"
            class="login-tab -mb-px border-b-2 border-transparent pb-3 text-[15px] transition-colors"
            :class="mode === 'account' ? 'login-tab--active' : 'login-tab--idle'"
            @click="mode = 'account'"
          >
            {{ t('login.tabAccount') }}
          </button>
          <button
            type="button"
            class="login-tab -mb-px border-b-2 border-transparent pb-3 text-[15px] transition-colors"
            :class="mode === 'sms' ? 'login-tab--active' : 'login-tab--idle'"
            @click="mode = 'sms'"
          >
            {{ t('login.tabSms') }}
          </button>
        </div>

        <form class="flex flex-col gap-6" @submit.prevent="handleLogin">
          <template v-if="mode === 'account'">
            <div class="login-field flex items-baseline gap-3 pb-2">
              <label class="w-24 shrink-0 text-[15px] text-white/95">{{ t('login.account') }}</label>
              <input
                v-model="username"
                type="text"
                autocomplete="username"
                :placeholder="t('login.accountPlaceholder')"
                class="min-w-0 flex-1 border-0 bg-transparent py-1 text-[15px] text-white outline-none placeholder:text-white/45"
              />
            </div>
            <div class="login-field flex items-baseline gap-3 pb-2">
              <label class="w-24 shrink-0 text-[15px] text-white/95">{{ t('login.password') }}</label>
              <input
                v-model="password"
                type="password"
                autocomplete="current-password"
                :placeholder="t('login.passwordPlaceholder')"
                class="min-w-0 flex-1 border-0 bg-transparent py-1 text-[15px] text-white outline-none placeholder:text-white/45"
              />
            </div>
          </template>

          <template v-else>
            <div class="login-field flex items-baseline gap-3 pb-2">
              <label class="w-24 shrink-0 text-[15px] text-white/95">{{ t('login.phone') }}</label>
              <input
                v-model="phone"
                type="tel"
                maxlength="11"
                inputmode="numeric"
                autocomplete="tel"
                :placeholder="t('login.phonePlaceholder')"
                class="min-w-0 flex-1 border-0 bg-transparent py-1 text-[15px] text-white outline-none placeholder:text-white/45"
              />
            </div>
            <div class="login-field flex items-baseline gap-3 pb-2">
              <label class="w-24 shrink-0 text-[15px] text-white/95">{{ t('login.smsCode') }}</label>
              <input
                v-model="smsCode"
                type="text"
                maxlength="6"
                inputmode="numeric"
                autocomplete="one-time-code"
                :placeholder="t('login.smsCodePlaceholder')"
                class="min-w-0 flex-1 border-0 bg-transparent py-1 text-[15px] text-white outline-none placeholder:text-white/45"
              />
              <button
                type="button"
                class="shrink-0 text-[14px] text-[#22c55e] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                :disabled="countdown > 0"
                @click="sendSmsCode"
              >
                {{ sendCodeLabel }}
              </button>
            </div>
          </template>

          <NButton
            attr-type="submit"
            type="primary"
            :loading="loading"
            class="login-submit mt-2 !h-11 !rounded-lg !text-[16px] !font-medium"
            block
          >
            {{ t('login.submit') }}
          </NButton>
        </form>
      </div>
    </aside>

    <!-- 小屏：背景叠在整页下方 -->
    <div class="login-page__hero-mobile pointer-events-none absolute inset-0 -z-10 lg:hidden">
      <img src="/login-bg.png" alt="" class="h-full w-full object-cover opacity-35" />
    </div>
  </div>
</template>

<style scoped>
.login-page {
  position: relative;
  background: #070f14;
}

.login-page__hero-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    rgba(8, 22, 28, 0.12) 0%,
    rgba(12, 40, 48, 0.38) 42%,
    rgba(6, 18, 26, 0.62) 100%
  );
}

.login-page__panel {
  position: relative;
  overflow: hidden;
  background: linear-gradient(165deg, rgba(14, 36, 46, 0.94) 0%, rgba(8, 22, 30, 0.97) 55%, rgba(6, 16, 22, 0.99) 100%);
  border-left: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: -16px 0 56px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(20px);
}

.login-page__panel-glow {
  position: absolute;
  inset: -40% -20% auto 30%;
  height: 55%;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--theme-primary, #679d3f) 35%, transparent) 0%,
    transparent 68%
  );
  opacity: 0.35;
  pointer-events: none;
}

.login-page__title {
  color: #fff;
  text-shadow: 0 2px 24px rgba(0, 0, 0, 0.35);
}

.login-tab--active {
  border-bottom-color: var(--theme-primary, #679d3f) !important;
  font-weight: 600;
  color: #fff;
}

.login-tab--idle {
  color: rgba(255, 255, 255, 0.76);
}

.login-tab--idle:hover {
  color: #fff;
}

.login-field {
  border-bottom: 1px solid rgba(255, 255, 255, 0.32);
  transition: border-color 0.2s ease;
}

.login-field:focus-within {
  border-bottom-color: var(--theme-primary, #679d3f);
}

.login-link {
  color: var(--theme-primary, #679d3f);
  font-weight: 500;
}

.login-submit {
  box-shadow: 0 8px 28px color-mix(in srgb, var(--theme-primary, #679d3f) 35%, transparent);
}
</style>
