export type Rol = 'Admin' | 'User'

export interface Usuario {
  id: number
  email: string
  nombreCompleto: string
  rol: Rol
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  expiresIn: number
  tokenType: string
  expiresAt: string
  usuario: Usuario
}

export interface Session {
  token: string
  expiresAt: number
  usuario: Usuario
}
