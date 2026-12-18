import { isAxiosError } from 'axios'

export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  errors?: Record<string, string[]>
  traceId?: string
}

export interface ApiError {
  status: number
  title: string
  message: string
  fieldErrors: Record<string, string>
  retryAfter?: number
}


export function toApiError(error: unknown): ApiError {
  if (isAxiosError<ProblemDetails>(error)) {
    if (!error.response) {
      return {
        status: 0,
        title: 'Sin conexión',
        message: error.code === 'ECONNABORTED'
          ? 'El servidor tardó demasiado en responder.'
          : 'No se pudo conectar con el servidor. Verifique que la API esté en ejecución.',
        fieldErrors: {},
      }
    }

    const { status, data, headers } = error.response
    const fieldErrors: Record<string, string> = {}
    for (const [key, messages] of Object.entries(data?.errors ?? {})) {
      const field = key.charAt(0).toLowerCase() + key.slice(1)
      if (messages?.length) fieldErrors[field] = messages[0]
    }

    const retryAfter = Number(headers?.['retry-after']) || undefined
    return {
      status,
      title: data?.title ?? 'Error',
      message: data?.detail ?? defaultMessage(status),
      fieldErrors,
      retryAfter,
    }
  }

  return { status: -1, title: 'Error', message: 'Ocurrió un error inesperado.', fieldErrors: {} }
}

function defaultMessage(status: number): string {
  switch (status) {
    case 400: return 'La solicitud contiene datos inválidos.'
    case 401: return 'Su sesión no es válida. Inicie sesión nuevamente.'
    case 403: return 'No tiene permisos para realizar esta acción.'
    case 404: return 'El recurso solicitado no existe.'
    case 409: return 'El recurso ya existe.'
    case 429: return 'Demasiadas solicitudes. Intente nuevamente en unos segundos.'
    case 503: return 'El servicio no está disponible temporalmente.'
    default: return 'Ocurrió un error en el servidor.'
  }
}
