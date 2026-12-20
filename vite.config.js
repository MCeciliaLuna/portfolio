import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { routesMeta } from './src/db/seo.js'
import { htmlPorRuta } from './src/utils/htmlPorRuta.js'

// La SPA tiene un solo index.html. Tras el build, este plugin escribe una copia por ruta con su
// propio <head> (los leen WhatsApp y los bots que no ejecutan JS) y un 404.html con noindex,
// que Netlify sirve con status 404. Una ruta nueva del router hay que sumarla acá y en netlify.toml.
const htmlPorRutaPlugin = () => {
  let outDir
  return {
    name: 'html-por-ruta',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const base = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      // me.html y no me/index.html: con una carpeta, Netlify redirige /me a /me/ (301)
      writeFileSync(resolve(outDir, 'me.html'), htmlPorRuta(base, routesMeta.me))
      writeFileSync(resolve(outDir, '404.html'), htmlPorRuta(base, routesMeta.notFound))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), htmlPorRutaPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          antd: ['antd']
        }
      }
    }
  },
  base: '/'
})
