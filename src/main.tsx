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
    void navigator.serviceWorker.register(`${baseUrl}sw.js`, { scope: baseUrl }).catch(error => {
      console.warn('Offline shell registration failed; app remains online-capable.', error)
    })
  })
}
