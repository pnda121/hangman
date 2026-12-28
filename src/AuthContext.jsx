import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Read localStorage once, so refreshing keeps the player signed in
  const [username, setUsername] = useState(() => localStorage.getItem('username') || '')

  const login = (name) => {
    localStorage.setItem('username', name)
    setUsername(name)
  }
  const logout = () => {
    localStorage.removeItem('username')
    setUsername('')
  }

  return (
    <AuthContext.Provider value={{ username, isLoggedIn: username !== '', login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
