import { defineConfig } from 'vite'
export default defineConfig({
  build: { target: 'es2022', outDir: '../aura/static', emptyOutDir: true, license: true },
  worker: { format: 'es' },
})
