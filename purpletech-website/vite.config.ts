import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `--mode preview` builds a single-page copy that works from any folder, for sharing drafts.
export default defineConfig(({ mode, command, isPreview }) => ({
  plugins: [react()],
  appType: command === 'serve' && !isPreview ? 'spa' : 'mpa',
  base: mode === 'preview' ? './' : '/',
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist' },
  // The back end is PHP. `npm run api` starts it, and both `npm run dev` and `npm run serve` pass /api on to it.
  server: { proxy: { '/api': `http://127.0.0.1:${process.env.API_PORT ?? 8080}` } },
}))
