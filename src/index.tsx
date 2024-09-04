import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './components'
import './style/index.scss'
import { Store } from './store'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Store>
      <App />
    </Store>
  </StrictMode>,
)
