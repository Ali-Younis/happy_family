import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      strategies:  'injectManifest',
      srcDir:      'src',
      filename:    'sw.js',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icon.svg'],
      manifest: {
        name:             'Family Hub',
        short_name:       'Family Hub',
        description:      'ADHD family routines & alerts — all in one place',
        theme_color:      '#6366f1',
        background_color: '#ffffff',
        display:          'standalone',
        orientation:      'portrait',
        scope:            '/',
        start_url:        '/',
        icons: [
          {
            src:     'icon.svg',
            sizes:   'any',
            type:    'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        // Cache all static assets
        globPatterns: ['**/*.{js,css,html,svg,ico,woff2}'],
        // Never cache Supabase API calls — always fetch live
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
            handler:    'NetworkOnly',
          },
        ],
      },
    }),
  ],
})

