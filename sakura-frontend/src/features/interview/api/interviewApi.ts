import type { AxiosResponse } from 'axios'
import API from '../../../lib/http'
import type {
  StartInterviewResponse,
  SubmitAnswerResponse,
  GenerateReportResponse,
} from '../types'

interface AuthResponse {
  access_token: string
  token_type: string
  user: {
    user_id: string
    name: string
    email: string
  }
}

interface RegisterResponse {
  user_id: string
  name: string
  email: string
}

export const startInterview = (
  scenarioId: string
): Promise<AxiosResponse<StartInterviewResponse>> =>
  API.post('/interview/start', {
    scenario_id: scenarioId,
  })

export const submitAnswer = (
  interviewId: string,
  audioBlob: Blob,
  turnNumber: number
): Promise<AxiosResponse<SubmitAnswerResponse>> => {
  const form = new FormData()
  form.append('audio', audioBlob, 'recording.webm')
  form.append('turn_number', String(turnNumber))

  return API.post(`/interview/${interviewId}/answer`, form)
}

export const endInterview = (interviewId: string): Promise<AxiosResponse> =>
  API.post(`/interview/${interviewId}/end`)

export const generateReport = (
  interviewId: string
): Promise<AxiosResponse<GenerateReportResponse>> =>
  API.post(`/report/${interviewId}/generate`)

export const downloadReportUrl = (interviewId: string): string =>
  `/report/${interviewId}/download`

export const getInterviewSpeechUrl = (interviewId: string): string =>
  `/interview/${interviewId}/question/audio`
