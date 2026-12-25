import API from '../../../lib/http'

export interface AuthUser {
  user_id: string
  name: string
  email: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: AuthUser
}

export type LanguageLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1'

export const login = (email: string, password: string) =>
  API.post<AuthResponse>('/auth/login', { email, password })

export const register = (
  name: string,
  email: string,
  password: string,
  level: LanguageLevel,
) => API.post<AuthUser>('/auth/register', { name, email, password, level })

export const saveAccessToken = (token: string) =>
  localStorage.setItem('access_token', token)

export const clearAccessToken = () =>
  localStorage.removeItem('access_token')
