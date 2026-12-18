import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '../auth/AuthContext'
import { LoginPage } from './LoginPage'

function renderLogin() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe('LoginPage', () => {
  it('valida campos obligatorios antes de llamar a la API', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    expect(await screen.findByText('El correo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument()
  })

  it('autocompleta las credenciales de prueba', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: /Administrador/ }))

    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('admin@pedidos.com')
    expect(screen.getByLabelText('Contraseña')).toHaveValue('Admin123*')
  })
})
