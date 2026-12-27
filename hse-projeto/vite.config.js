import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')
  const verificationCode = (env.VITE_META_DOMAIN_VERIFICATION || '').trim()

  const metaDomainVerificationPlugin = {
    name: 'meta-domain-verification',
    transformIndexHtml() {
      if (!verificationCode) return []
      return [
        {
          tag: 'meta',
          attrs: {
            name: 'facebook-domain-verification',
            content: verificationCode,
          },
          injectTo: 'head',
        },
      ]
    },
  }

  return {
    plugins: [vue(), metaDomainVerificationPlugin, mode === 'development' && vueDevTools()].filter(
      Boolean,
    ),
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
