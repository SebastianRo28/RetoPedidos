import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, Package, ShieldCheck, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../auth/useAuth'
import { toApiError, type ApiError } from '../api/errors'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Field'
import type { LoginRequest } from '../auth/types'

const DEMO_USERS = [
  { label: 'Administrador', email: 'admin@pedidos.com', password: 'Admin123*', icon: ShieldCheck },
  { label: 'Usuario', email: 'user@email.com', password: '123456', icon: UserRound },
]

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({ defaultValues: { email: '', password: '' } })

  const onSubmit = async (values: LoginRequest) => {
    setError(null)
    try {
      const usuario = await login(values)
      toast.success(`¡Bienvenido, ${usuario.nombreCompleto}!`)
      navigate(from, { replace: true })
    } catch (e) {
      setError(toApiError(e))
    }
  }

  const fillDemo = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', password, { shouldValidate: true })
    setError(null)
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-sky-500/20 blur-3xl" aria-hidden />
        <div className="relative flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-lg bg-brand-600">
            <Package className="size-5" />
          </div>
          <span className="text-lg font-semibold">Gestión de Pedidos</span>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">Controle sus pedidos de principio a fin.</h2>
          <p className="mt-4 text-slate-300">
            Registre, consulte, actualice y elimine pedidos de forma segura con autenticación JWT, validaciones de
            negocio y una API resiliente.
          </p>
        </div>
        <p className="relative text-sm text-slate-400">Reto Técnico Fullstack Senior · .NET 8 + React</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex size-9 items-center justify-center rounded-lg bg-brand-700 text-white">
              <Package className="size-5" />
            </div>
            <span className="text-lg font-semibold">Gestión de Pedidos</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Iniciar sesión</h1>
          <p className="mt-1.5 text-sm text-slate-500">Ingrese sus credenciales para continuar.</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
            <Input
              label="Correo electrónico"
              type="email"
              autoComplete="username"
              autoFocus
              placeholder="usuario@empresa.com"
              leading={<Mail className="size-4" />}
              error={errors.email?.message}
              {...register('email', {
                required: 'El correo es obligatorio.',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Ingrese un correo válido.' },
              })}
            />
            <Input
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              leading={<Lock className="size-4" />}
              error={errors.password?.message}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="rounded-md p-1.5 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              }
              {...register('password', { required: 'La contraseña es obligatoria.' })}
            />

            {error && (
              <div role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">
                {error.status === 401 ? 'Correo o contraseña incorrectos.' : error.message}
                {error.status === 429 && error.retryAfter ? ` Espere ${error.retryAfter} s.` : null}
              </div>
            )}

            <Button type="submit" className="w-full" loading={isSubmitting}>
              Ingresar
            </Button>
          </form>

          <div className="mt-8">
            <div className="relative text-center text-xs text-slate-400">
              <span className="relative z-10 bg-slate-50 px-2">Usuarios de prueba</span>
              <div className="absolute inset-x-0 top-1/2 border-t border-slate-200" aria-hidden />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {DEMO_USERS.map(({ label, email, password, icon: Icon }) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => fillDemo(email, password)}
                  className="rounded-lg bg-white p-3 text-left shadow-sm ring-1 ring-slate-200 transition hover:ring-brand-500"
                >
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                    <Icon className="size-4 text-brand-700" />
                    {label}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">{email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
