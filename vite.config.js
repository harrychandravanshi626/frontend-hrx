import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const resolveBackendTarget = (env) => {
  if (env.VITE_BACKEND_URL) {
    return env.VITE_BACKEND_URL.replace(/\/+$/, '')
  }
  const portFile = path.resolve(__dirname, '../backend/.port')
  try {
    if (fs.existsSync(portFile)) {
      const port = fs.readFileSync(portFile, 'utf8').trim()
      if (port) return `http://localhost:${port}`
    }
  } catch {
    // use default
  }
  return 'http://localhost:5000'
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const backendTarget = resolveBackendTarget(env)

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: backendTarget, changeOrigin: true },
        '/uploads': { target: backendTarget, changeOrigin: true },
      },
    },
    preview: {
      proxy: {
        '/api': { target: backendTarget, changeOrigin: true },
        '/uploads': { target: backendTarget, changeOrigin: true },
      },
    },
  }
})
