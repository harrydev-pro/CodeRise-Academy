import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import process from 'node:process'

// Sample-data fallbacks and the local login bypass are gated on import.meta.env.DEV, which Vite
// derives from NODE_ENV. A production-mode build run with NODE_ENV=development (a stray shell or
// CI variable) would ship them, so refuse to build in that case instead.
function productionBuildGuard() {
  return {
    name: 'coderise:production-build-guard',
    apply: 'build',
    configResolved(config) {
      if (config.mode === 'production' && (!config.isProduction || config.env.DEV)) {
        throw new Error(
          '[coderise] Refusing to build: mode is "production" but NODE_ENV is ' +
          `"${process.env.NODE_ENV}". Development-only code (sample data, login bypass) would ship. ` +
          'Unset NODE_ENV or set NODE_ENV=production and build again.',
        )
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(async ({ mode, command }) => {
  const env = loadEnv(mode, '.', '')
  const localApi = (env.VITE_DEV_API_URL || 'http://localhost:3000').replace(/\/+$/, '')
  const productionApi = (env.VITE_PRODUCTION_API_URL || 'https://coderise-academy-backend667-1.onrender.com').replace(/\/+$/, '')
  // Sending local development traffic to the live backend is opt-in only, so signing in on
  // localhost can never change live data by accident. Set VITE_ALLOW_PROD_PROXY=true in
  // .env.local to allow it; CI never sets it.
  const allowProductionProxy = env.VITE_ALLOW_PROD_PROXY === 'true' && !env.CI
  let apiTarget = localApi

  // The browser always uses same-origin /api. During local development, use the local
  // backend; fall back to Render only when that was explicitly allowed above.
  if (command === 'serve') {
    let localReady
    try {
      const response = await fetch(`${localApi}/health/ready`, { signal: AbortSignal.timeout(3000) })
      localReady = response.ok
    } catch {
      localReady = false
    }
    if (!localReady && allowProductionProxy) apiTarget = productionApi
    if (apiTarget === productionApi) {
      console.warn(`\n[vite] WARNING: /api is proxied to the LIVE backend (${apiTarget}). Anything you change here changes real data.\n`)
    } else if (!localReady) {
      console.warn(`\n[vite] The local backend at ${localApi} is not ready, so API calls will fail. Start it and restart Vite,\n` +
        '[vite] or set VITE_ALLOW_PROD_PROXY=true in .env.local to use the live backend on purpose.\n')
    } else {
      console.info(`[vite] API proxy target: ${apiTarget}`)
    }
  }

  const proxyFor = (target) => ({
    '/api': {
      target,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api(?=\/|$)/, '') || '/',
    },
  })

  return {
    define: {
      // Lets the dev build show a warning banner while it talks to the live backend.
      'import.meta.env.VITE_DEV_PROXY_IS_PRODUCTION': JSON.stringify(command === 'serve' && apiTarget === productionApi),
    },
    plugins: [
      productionBuildGuard(),
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] })
    ],
    server: {
      // Local development uses the local backend (Render only with VITE_ALLOW_PROD_PROXY=true).
      proxy: proxyFor(apiTarget),
    },
    preview: {
      // `vite preview` serves a production build locally, so send its API calls to Render.
      // Actual Vercel deployments use the equivalent external rewrite in vercel.json.
      proxy: proxyFor(productionApi),
    },
  }
})
