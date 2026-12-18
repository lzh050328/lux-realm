import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'release',
    emptyOutDir: false,
    rolldownOptions: { input: ['index.html', 'apps.html'] },
  },
})
