import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/** Caminho do repositório no GitHub Pages (design › Demonstração no GitHub Pages). */
const PAGES_BASE = '/comparador-jogadores-ultimate-team/'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // Dev usa a raiz; build e preview usam o caminho do Pages.
  base: command === 'serve' && !isPreview ? '/' : PAGES_BASE,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}))
