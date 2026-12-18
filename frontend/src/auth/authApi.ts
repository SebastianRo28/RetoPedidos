import { http } from '../api/client'
import type { LoginRequest, LoginResponse } from './types'

export const authApi = {
  login: (request: LoginRequest) => http.post<LoginResponse>('/auth/login', request).then((r) => r.data),
}
