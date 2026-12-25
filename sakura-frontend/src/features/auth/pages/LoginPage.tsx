import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, saveAccessToken } from '../api/authApi'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await login(email, password)
      saveAccessToken(response.data.access_token)
      navigate('/', { replace: true })
    } catch {
      setError('Could not sign in. Check your email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="start-page"><section className="start-card">
      <div className="start-brand"><span aria-hidden="true">🌸</span> SakuraPath</div>
      <p className="start-eyebrow">WELCOME BACK</p><h1>Sign in</h1>
      <p className="start-copy">Continue your Japanese interview practice.</p>
      <form className="start-form" onSubmit={handleSubmit}>
        <div className="start-field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="start-field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        {error && <p className="start-error" role="alert">{error}</p>}
        <button className="start-submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="auth-switch">New to SakuraPath? <Link to="/register">Create an account</Link></p>
    </section></main>
  )
}
