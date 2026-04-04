import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  build: {
    // Increase the chunk size limit to hide warnings for large libraries
    chunkSizeWarningLimit: 1000, 
    // Improve chunking for large libraries like recharts/lucide
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'recharts', 'lucide-react', 'axios', 'zustand'],
        },
      },
    },
  },
})
