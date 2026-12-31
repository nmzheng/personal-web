import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/familjen-grotesk'
import './index.css'
import App from './App.tsx'

// Some phones outline whatever was just tapped, like browsers do for people
// using a keyboard. This tells index.css when there really is a keyboard in use.
const root = document.documentElement
window.addEventListener('keydown', () => root.classList.add('keys'), true)
window.addEventListener('pointerdown', () => root.classList.remove('keys'), true)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)
