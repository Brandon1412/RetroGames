import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import AutenticacaoProvider from './contexts/AutenticacaoProvider'
import CarrinhoProvider from './contexts/CarrinhoProvider'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AutenticacaoProvider>
        <CarrinhoProvider>
          <App />
        </CarrinhoProvider>
      </AutenticacaoProvider>
    </BrowserRouter>
  </StrictMode>,
)