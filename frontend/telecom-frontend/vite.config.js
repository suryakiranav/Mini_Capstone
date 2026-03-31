import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/auth':     { target: 'http://localhost:8000', changeOrigin: true },
      '/tickets':  { target: 'http://localhost:8000', changeOrigin: true },
      '/network':  { target: 'http://localhost:8000', changeOrigin: true },
      '/admin':    { target: 'http://localhost:8000', changeOrigin: true },
      '/engineer': { target: 'http://localhost:8000', changeOrigin: true },
    },

  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.jsx',
  },
})
