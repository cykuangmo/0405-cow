<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { NIcon } from 'naive-ui'
import { HomeOutline, SettingsOutline } from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const title = computed(() => {
  const key = route.meta.titleKey
  return typeof key === 'string' ? t(key) : t('layout.appTitle')
})

function back() {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    void router.back()
    return
  }
  void router.push('/mobile')
}

function goHome() {
  void router.push('/mobile')
}

function goPc() {
  void router.push('/dashboard')
}
</script>

<template>
  <div class="weapp weapp--subpage mobile-app-chrome">
    <header class="weapp__nav weapp__nav--sub">
      <button type="button" class="weapp__nav-back" @click="back">
        {{ t('mobilePortal.navBack') }}
      </button>
      <div class="weapp__nav-title-wrap">
        <span class="weapp__nav-title">{{ title }}</span>
      </div>
      <span class="weapp__nav-placeholder" aria-hidden="true" />
    </header>
    <main class="weapp__main weapp__main--embed">
      <router-view />
    </main>
    <footer class="weapp__tabbar">
      <button type="button" class="weapp__tab weapp__tab--on" @click="goHome">
        <NIcon :component="HomeOutline" :size="22" />
        <span>{{ t('mobilePortal.tabHome') }}</span>
      </button>
      <button type="button" class="weapp__tab" @click="goPc">
        <NIcon :component="SettingsOutline" :size="22" />
        <span>{{ t('mobilePortal.tabPc') }}</span>
      </button>
    </footer>
  </div>
</template>

<!-- 父级 MobileShellLayout 已加载 mobile-weapp-shared.css -->
<style src="@/styles/mobile-app-pages.css"></style>
