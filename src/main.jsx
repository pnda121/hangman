import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext.jsx'
import Login from './Login.jsx'
import Game from './Game.jsx'
import './style.css'

// Check the saved session before deciding which page to show
function App() {
  const { isLoggedIn } = useAuth()
  return (
    <Routes>
      <Route path="/" element={<Navigate to={isLoggedIn ? '/game' : '/login'} replace />} />
      <Route path="/login" element={isLoggedIn ? <Navigate to="/game" replace /> : <Login />} />
      <Route path="/game" element={isLoggedIn ? <Game /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter><App /></HashRouter>
    </AuthProvider>
  </StrictMode>
)
