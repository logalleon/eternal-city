import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import { App } from './components'
import './style/index.scss'
import { Store } from './store'
import { theme } from './theme'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <Store>
        <App />
      </Store>
    </ThemeProvider>
  </StrictMode>,
)
