import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Manusのプロキシドメインを許可
    allowedHosts: ['.manus-asia.computer'],
    proxy: {
      // tRPCのAPIリクエストをバックエンドにプロキシ
      '/trpc': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})

