import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { triggerSafeChunkReload } from './lib/lazyWithRetry.js'

window.addEventListener('vite:preloadError', (event) => {
  if (triggerSafeChunkReload('vite-preload')) {
    event.preventDefault()
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
