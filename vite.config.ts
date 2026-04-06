import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'

/** 仅从 .env.production 读取 VITE_BASE_PATH，避免本机 shell 里的同名变量覆盖仓库配置 */
function readProductionBaseFromFile(cwd: string): string | undefined {
  const filePath = path.join(cwd, '.env.production')
  if (!fs.existsSync(filePath)) return undefined
  const text = fs.readFileSync(filePath, 'utf-8')
  const m = text.match(/^\s*VITE_BASE_PATH\s*=\s*(\S+)/m)
  const v = m?.[1]?.trim()
  if (!v) return undefined
  return v.replace(/^["']|["']$/g, '')
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const baseFromFile = mode === 'production' ? readProductionBaseFromFile(process.cwd()) : undefined
  const base = baseFromFile || env.VITE_BASE_PATH || '/'

  return {
    base,
    plugins: [vue(), vueJsx(), vueDevTools(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: '0.0.0.0',
    },
  }
})
