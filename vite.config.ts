import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const isSingle = mode === 'single';
  const isApk = mode === 'capacitor';
  return {
    base: './',
    plugins: isSingle
      ? [viteSingleFile()]
      : isApk
        ? []
        : [
            VitePWA({
              registerType: 'autoUpdate',
              includeAssets: ['icon-192.png', 'icon-512.png'],
              manifest: {
                name: '白鹿账簿 · The White Hart Ledger',
                short_name: '白鹿账簿',
                description: '1362 圣裘德河谷 · 成人向暗黑中世纪叙事模拟游戏',
                theme_color: '#0c1118',
                background_color: '#0c1118',
                display: 'standalone',
                orientation: 'portrait',
                icons: [
                  { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
                  { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
                ]
              },
              workbox: {
                globPatterns: ['**/*.{js,css,html,webp,mp3,png}']
              }
            })
          ],
    build: {
      target: 'es2022',
      outDir: isSingle ? 'dist-single' : 'dist',
      assetsInlineLimit: isSingle ? 1024 * 1024 * 6 : 8192,
      cssCodeSplit: !isSingle
    }
  };
});
