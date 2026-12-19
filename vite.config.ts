import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const isSingle = mode === 'single';
  return {
    base: './',
    plugins: isSingle ? [viteSingleFile()] : [],
    build: {
      target: 'es2022',
      outDir: isSingle ? 'dist-single' : 'dist',
      assetsInlineLimit: isSingle ? 1024 * 1024 * 4 : 8192,
      cssCodeSplit: !isSingle
    }
  };
});
