import { useState } from 'react'
import { register, login } from '../services/api.js'

function AuthForm({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (isRegister) {
        await register(email, password)
        setSuccess('Konto erstellt! Du kannst dich jetzt anmelden.')
        setIsRegister(false)
        setPassword('')
      } else {
        await login(email, password)
        onLogin()
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-card">
      <h2>{isRegister ? 'Registrieren' : 'Anmelden'}</h2>

      {error && <div className="message message-error">{error}</div>}
      {success && <div className="message message-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">E-Mail</label>
          <input
            id="email"
            type="email"
            placeholder="deine@email.de"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Passwort</label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </div>

        <button type="submit" className="btn-calculate" disabled={loading}>
          {loading
            ? 'Laden...'
            : isRegister
              ? 'Konto erstellen'
              : 'Anmelden'}
        </button>
      </form>

      <p className="auth-toggle">
        {isRegister ? 'Bereits ein Konto?' : 'Noch kein Konto?'}{' '}
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setIsRegister(!isRegister)
            setError('')
            setSuccess('')
          }}
        >
          {isRegister ? 'Anmelden' : 'Registrieren'}
        </button>
      </p>
    </div>
  )
}

export default AuthForm
