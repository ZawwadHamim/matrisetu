import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// First visit lands on the welcome screen; deep links (e.g. #/risk) still open directly.
if (!window.location.hash) window.location.hash = '#/welcome'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
