import { useState } from 'react'
import { useAuth } from './AuthContext.jsx'

export default function Login() {
  const [name, setName] = useState('')
  const { login } = useAuth()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) login(name.trim())
  }

  return (
    <form className="login" onSubmit={handleSubmit}>
      <label>Username <input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></label>
      <button type="submit">Login</button>
    </form>
  )
}
