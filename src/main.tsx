import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const baseUrl = import.meta.env.BASE_URL
    const buildId = encodeURIComponent(import.meta.env.VITE_BUILD_ID || 'local')
    const hadController = Boolean(navigator.serviceWorker.controller)
    let reloadingForUpdate = false

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloadingForUpdate) return
      reloadingForUpdate = true
      window.location.reload()
    })

    void navigator.serviceWorker.register(`${baseUrl}sw.js?build=${buildId}`, { scope: baseUrl, updateViaCache: 'none' })
      .then(registration => registration.update())
      .catch(error => {
        console.warn('Offline shell registration/update failed; app remains online-capable.', error)
      })
  })
}
