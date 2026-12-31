import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/press-start-2p'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles.css'
import { actions } from './lib/store'
import { lowPower, prefersReducedMotion } from './lib/device'

actions.setQuality(lowPower ? 'low' : 'high')
actions.setReduceMotion(prefersReducedMotion)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
