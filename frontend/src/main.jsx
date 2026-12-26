import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/rajdhani/500.css'
import '@fontsource/rajdhani/600.css'
import '@fontsource/rajdhani/700.css'
import '@fontsource-variable/archivo'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/theme.css'
import './styles/layout.css'
import './styles/pages.css'
import { readTheme } from './theme.js'
import App from './App.jsx'
import './csrf.js'

// Set the theme before the first paint so there is no flash.
document.documentElement.dataset.theme = 'dark' // one design for both modes
document.documentElement.dataset.mode = readTheme() // only the colours change

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
