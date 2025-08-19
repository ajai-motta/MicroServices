import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',   // listen on all interfaces (important inside Docker/K8s)
    port: 5173,        // dev server port
    allowedHosts: [
      'posts.com'      // allow ingress host
    ]
  }
})
