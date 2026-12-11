import { apiPost } from './http'
import type { User } from './types'

export interface LoginResponse {
  accessToken: string
  user: User
}

export function loginRequest(
  email: string,
  password: string,
): Promise<LoginResponse> {
  return apiPost<LoginResponse>('/login', { email, password })
}
