import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { handleWishes } from './server/wishes.js'

// Serves POST /api/wishes during `npm run dev` with the same code Vercel runs in production.
// Credentials come from .env.local (git-ignored) and never reach the browser bundle.
function wishesApi(env) {
  return {
    name: 'wishes-api',
    configureServer(server) {
      server.middlewares.use('/api/wishes', (req, res) => {
        let raw = ''
        req.on('data', (c) => {
          raw += c
          if (raw.length > 20000) req.destroy()
        })
        req.on('end', async () => {
          const { status, body } = await handleWishes({ method: req.method, body: raw, env, ip: req.socket.remoteAddress })
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-store')
          res.end(JSON.stringify(body))
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), wishesApi(loadEnv(mode, process.cwd(), ''))],
  server: { port: 5173, host: true },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Three.js has no React dependency, so it can safely live in its own cached chunk.
        // React and everything that uses it stay together to keep load order correct.
        manualChunks: (id) => (/node_modules[\/]three[\/]/.test(id) ? 'three' : undefined),
      },
    },
  },
}))
