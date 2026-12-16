import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './screens/App'
import './styles/global.css'
import './styles/ui-kit.css'
import './styles/viewport.css'
import './styles/field-states.css'
import './styles/control-sizes.css'
import { installViewport } from './services/viewport'
import { installPlatformTypography } from './services/platformTypography'

installPlatformTypography()
installViewport()

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' })
      .catch(error => console.warn('No se pudo registrar el service worker', error))
  })
}
