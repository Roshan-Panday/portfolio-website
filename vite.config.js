import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// ── Upload Gallery Plugin ─────────────────────────────────────────────────────
// Scans public/assets/img/upload/ and exposes a virtual module that returns
// the list of image URLs. Works in both dev (HMR) and production build.
const UPLOAD_DIR = path.resolve('./public/assets/img/upload')
const VIRTUAL_ID = 'virtual:upload-images'
const RESOLVED_VIRTUAL_ID = '\0' + VIRTUAL_ID
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif'])
const BASE = '/portfolio-website/'

function uploadGalleryPlugin() {
  return {
    name: 'upload-gallery',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return
      let files = []
      if (fs.existsSync(UPLOAD_DIR)) {
        files = fs.readdirSync(UPLOAD_DIR)
          .filter(f => IMAGE_EXTS.has(path.extname(f).toLowerCase()) && !f.startsWith('.'))
          .map(f => `${BASE}assets/img/upload/${f}`)
      }
      return `export default ${JSON.stringify(files)};`
    },
    // Watch the folder in dev so adding a file triggers HMR
    configureServer(server) {
      server.watcher.add(UPLOAD_DIR)
      server.watcher.on('all', (event, file) => {
        if (file.startsWith(UPLOAD_DIR)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID)
          if (mod) server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: 'full-reload' })
        }
      })
    },
  }
}
// ─────────────────────────────────────────────────────────────────────────────

export default defineConfig({
  base: '/portfolio-website/',
  plugins: [react(), uploadGalleryPlugin()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-framer': ['framer-motion'],
          'vendor-three': ['three', '@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
          'vendor-gsap': ['gsap'],
          'vendor-lenis': ['lenis'],
          'vendor-zustand': ['zustand'],
        }
      }
    }
  }
})
