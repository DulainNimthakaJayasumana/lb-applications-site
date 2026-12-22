import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Browsers refuse module scripts from a double-clicked file, so the build ships one classic script.
const classicScript: Plugin = {
  name: 'classic-script',
  apply: 'build',
  transformIndexHtml: { order: 'post', handler: html => html.replace(/type="module" crossorigin/g, 'defer').replace(/ crossorigin(?= href="\.)/g, '') },
}

// Relative base: the built folder works at any address, including a sub-folder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), classicScript],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { output: { format: 'iife' } } },
})
