import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
      manifest: {
        name: 'Stromkreis-Werkstatt',
        short_name: 'Stromkreis',
        lang: 'de',
        display: 'standalone',
        orientation: 'any',
        background_color: '#fff8ec',
        theme_color: '#2b4a7a',
        start_url: '.',
        scope: '.',
      },
      pwaAssets: { config: true },
    }),
  ],
  resolve: { conditions: ['browser'] },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./tests/setup.ts'] },
})
