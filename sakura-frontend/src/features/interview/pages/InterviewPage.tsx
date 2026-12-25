import { useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AudioRecorder from '../components/AudioRecorder'
import { submitAnswer, endInterview, getInterviewSpeechUrl } from '../api/interviewApi'

export default function InterviewPage() {
  const { interviewId } = useParams<{ interviewId: string }>()
  const navigate = useNavigate()
  const [turnNumber, setTurnNumber] = useState(1)
  const [transcript, setTranscript] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const questionAudioRef = useRef<HTMLAudioElement | null>(null)

  const speakQuestion = () => {
    if (!interviewId) return
    questionAudioRef.current?.pause()
    const audio = new Audio(getInterviewSpeechUrl(interviewId))
    questionAudioRef.current = audio
    setError('')
    audio.onerror = () => setError('Could not load manager audio. Check the backend and Murf configuration.')
    audio.play().catch(() => setError('Playback was blocked. Press Play voice to try again.'))
  }

  const handleRecordingComplete = async (audioBlob: Blob) => {
    if (!interviewId) return
    setLoading(true)
    setError('')
    setTranscript('')
    setFeedback('')
    try {
      const { data } = await submitAnswer(interviewId, audioBlob, turnNumber)
      setTranscript(data.transcript)
      setFeedback(data.feedback ?? '')
      if (data.is_complete) {
        navigate(`/report/${interviewId}`)
      } else {
        setTurnNumber(data.turn_number)
        // The backend has advanced its active question; speak it for the next turn.
        window.setTimeout(speakQuestion, 250)
      }
    } catch {
      setError('Failed to process your answer. Please try recording again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEnd = async () => {
    if (!interviewId) return
    await endInterview(interviewId)
    navigate(`/report/${interviewId}`)
  }

  return (
    <main className="voice-page">
      <header className="voice-header">
        <a className="voice-brand" href="/">桜 SakuraPath</a>
        <span className="turn-label">Turn {turnNumber}</span>
      </header>

      <section className="voice-stage" aria-label="Voice interview">
        <div className="speaker-orb" aria-hidden="true"><span>♫</span></div>
        <h1>Your Japanese manager</h1>
        <p>Listen to the spoken question, then answer out loud.</p>
        <button className="btn-play-question" type="button" onClick={speakQuestion}>
          🔊 Play voice
        </button>
      </section>

      <section className="voice-controls" aria-label="Your answer">
        {loading ? <p className="loading">Transcribing your answer…</p> : <AudioRecorder onRecordingComplete={handleRecordingComplete} />}
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      {transcript && <section className="transcript-box"><p className="transcript-label">Your transcript</p><p>{transcript}</p></section>}
      {feedback && <section className="transcript-box"><p className="transcript-label">AI coach</p><p>{feedback}</p></section>}
      <button className="btn-end" type="button" onClick={handleEnd}>End Interview Early</button>
    </main>
  )
}
