import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves the app from https://<user>.github.io/PactlySync/
export default defineConfig({
  base: '/PactlySync/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon-64.png', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'PactlySync – Abos & Verträge',
        short_name: 'PactlySync',
        description: 'Privacy-First Verwaltung von Abos, Verträgen und Kündigungsfristen – 100 % lokal.',
        lang: 'de',
        theme_color: '#140a0b',
        background_color: '#140a0b',
        display: 'standalone',
        start_url: '/PactlySync/',
        scope: '/PactlySync/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
});
