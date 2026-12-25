import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { generateReport, downloadReportUrl } from '../../interview/api/interviewApi'

type ReportStatus = 'generating' | 'ready' | 'error'

export default function ReportPage() {
  const { interviewId } = useParams<{ interviewId: string }>()
  const navigate = useNavigate()
  const [status, setStatus] = useState<ReportStatus>('generating')
  const [error, setError] = useState<string>('')

  useEffect(() => {
    if (!interviewId) return
    generateReport(interviewId)
      .then(() => setStatus('ready'))
      .catch(() => {
        setStatus('error')
        setError('Failed to generate report. Please try again.')
      })
  }, [interviewId])

  return (
    <div className="page">
      <h1>🌸 SakuraPath</h1>
      <h2>Interview Report</h2>

      {status === 'generating' && (
        <p className="loading">⏳ Evaluating your responses and generating report...</p>
      )}

      {status === 'ready' && interviewId && (
        <>
          <p className="success">✅ Report ready!</p>
          <a href={downloadReportUrl(interviewId)} target="_blank" rel="noreferrer">
            <button className="btn-download">📄 Download PDF Report</button>
          </a>
        </>
      )}

      {status === 'error' && (
        <>
          <p className="error">{error}</p>
          <button
            onClick={() => navigate('/')}
            style={{ marginTop: '16px', background: '#ecf0f1', color: '#2c3e50' }}
          >
            Back to Start
          </button>
        </>
      )}
    </div>
  )
}
