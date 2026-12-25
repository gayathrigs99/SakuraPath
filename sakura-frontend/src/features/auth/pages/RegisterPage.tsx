import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { register, type LanguageLevel } from '../api/authApi'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [level, setLevel] = useState<LanguageLevel | ''>('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!level) {
      setError('Choose your Japanese level.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await register(name, email, password, level)
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (error) {
      const detail = axios.isAxiosError(error) ? error.response?.data?.detail : null
      setError(typeof detail === 'string' ? detail : 'Could not create the account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="start-page"><section className="start-card">
      <div className="start-brand"><span aria-hidden="true">🌸</span> SakuraPath</div>
      <p className="start-eyebrow">START PRACTICING</p><h1>Create account</h1>
      <p className="start-copy">Create your candidate account to begin.</p>
      <form className="start-form" onSubmit={handleSubmit}>
        <div className="start-field"><label htmlFor="name">Name</label><input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="start-field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="start-field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /><small>Use at least 8 characters.</small></div>
        <div className="start-field">
          <label htmlFor="level">Japanese level</label>
          <select
            id="level"
            value={level}
            onChange={(event) => {
              const value = event.target.value
              setLevel(
                value === 'N5' || value === 'N4' || value === 'N3' || value === 'N2' || value === 'N1'
                  ? value
                  : '',
              )
            }}
            required
          >
            <option value="" disabled>Select your level</option>
            <option value="N5">N5 — Beginner</option>
            <option value="N4">N4 — Elementary</option>
            <option value="N3">N3 — Intermediate</option>
            <option value="N2">N2 — Upper-intermediate</option>
            <option value="N1">N1 — Advanced</option>
          </select>
        </div>
        {error && <p className="start-error" role="alert">{error}</p>}
        <button className="start-submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
    </section></main>
  )
}
