
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'


import App from './App.jsx'
import { AppProvider } from './src/store/providers.jsx'
import PWAInstallPrompt from './src/components/layout/PWAInstallPrompt.jsx'

import "./src/styles/global.css"
import "./src/styles/variables.css"
import "./src/styles/components.css"
import "./src/styles/responsive.css"
import "./src/styles/app.css"
import "./src/styles/community.css"
import "./src/styles/community-premium.css"
import "./src/styles/community-competitions.css"
import "./src/styles/community-hackathons.css"
import "./src/styles/community-admin-review.css"
import "./src/styles/community-projects.css"
import "./src/styles/community-admin-events.css"
import "./src/styles/community-teams.css"
import "./src/styles/community-admin-manage.css"
import "./src/styles/theme-colors.css"
import "./src/styles/theme.css"
import "./src/features/theme/theme.js"

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
        <PWAInstallPrompt />
      </AppProvider>
    </BrowserRouter>
  </React.StrictMode>,
)

// Development only: a banner that cannot be missed while /api goes to the live backend.
if (import.meta.env.DEV && import.meta.env.VITE_DEV_PROXY_IS_PRODUCTION) {
  const banner = document.createElement('div')
  banner.setAttribute('role', 'alert')
  banner.textContent = 'LIVE DATA: this local dev server is connected to the production backend. Changes you make here are real.'
  banner.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;padding:8px 12px;background:#b42318;color:#fff;font:600 13px/1.4 system-ui,sans-serif;text-align:center;pointer-events:none'
  document.body.appendChild(banner)
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('CodeRise offline support could not be enabled:', error)
    })
  }, { once: true })
}
