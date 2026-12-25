import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App.tsx'
// @ts-expect-error CSS side-effect imports are handled by the bundler.
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
  