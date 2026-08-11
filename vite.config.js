import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy vers l'API Trustline (évite les problèmes de CORS en dev).
    proxy: {
      '/api': {
        target: 'http://83.229.82.74:8000',
        changeOrigin: true,
      },
    },
  },
})
