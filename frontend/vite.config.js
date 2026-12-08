import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],   // leave this line as the file already has it
  server: { proxy: { '/api': 'http://localhost:8080' } },
})