import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { App } from './app/App'
import { rootErrorOptions } from './app/errorReporting'
import { routes } from './app/routes'
import './styles/global.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Elemento #root não encontrado em index.html')
}

// Erros capturados por error boundaries: um registro, com componentStack (D-18).
createRoot(root, rootErrorOptions).render(
  <StrictMode>
    <App router={createBrowserRouter(routes)} />
  </StrictMode>,
)
