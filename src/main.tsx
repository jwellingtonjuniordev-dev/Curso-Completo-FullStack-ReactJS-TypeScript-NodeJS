import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// Liga a sincronização entre dispositivos antes de desenhar a página.
import './lib/sync'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
