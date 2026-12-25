export interface StartInterviewResponse {
  status: string
  interview_id: string
  turn_number: number
}

export interface SubmitAnswerResponse {
  status: string
  interview_id: string
  transcript: string
  feedback: string | null
  turn_number: number
  is_complete: boolean
}

export interface CurrentQuestionResponse {
  status: string
  question_text: string
  turn_number: number
}

export interface GenerateReportResponse {
  status: string
  interview_id: string
  report_path: string
}
