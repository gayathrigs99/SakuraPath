import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { startInterview } from '../api/interviewApi'
import { Link } from 'react-router-dom'

export default function StartPage() {
  const [scenarioId, setScenarioId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const authenticated = Boolean(localStorage.getItem('access_token'))

  const handleStart = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await startInterview(scenarioId)
      navigate(`/interview/${response.data.interview_id}`)
    } catch {
      setError('Could not start the interview. Check the scenario and make sure you are signed in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="start-page">
      <section className="start-card">
        <div className="start-brand"><span aria-hidden="true">🌸</span> SakuraPath</div>
        <p className="start-eyebrow">VOICE INTERVIEW PRACTICE</p>
        <h1>Japanese Interview Practice</h1>
        <p className="start-copy">Choose a scenario to begin your voice interview.</p>

        {!authenticated ? (
          <div className="auth-actions">
            <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
            <p className="auth-switch">New here? <Link to="/register">Create an account</Link></p>
          </div>
        ) : (
        <form onSubmit={handleStart} className="start-form">
          <div className="start-field">
            <label htmlFor="scenarioId">Scenario ID</label>
            <input
              id="scenarioId"
              value={scenarioId}
              onChange={(event) => setScenarioId(event.target.value)}
              placeholder="Enter scenario ID"
              required
            />
          </div>
          {error && <p className="start-error" role="alert">{error}</p>}
          <button className="start-submit" type="submit" disabled={loading}>
            {loading ? 'Starting…' : 'Start interview'}
            {!loading && <span aria-hidden="true"> →</span>}
          </button>
        </form>
        )}
      </section>
    </main>
  )
}
