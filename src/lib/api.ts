import axios, { isAxiosError } from 'axios'

// Same-origin '/api' (proxied to the backend in dev). `withCredentials` sends the
// httpOnly auth cookie; the token itself is never visible to this code.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

type FastApiValidationError = { msg: string; loc?: (string | number)[] }

/** Turn an axios/FastAPI error into a message fit to show the user. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!isAxiosError(error)) return fallback
  if (!error.response) return 'Can’t reach the server. Check your connection and try again.'
  const detail = (error.response.data as { detail?: unknown } | undefined)?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length > 0) {
    return (detail as FastApiValidationError[])
      .map((d) => d.msg.replace(/^Value error, /, ''))
      .join(' ')
  }
  return fallback
}

export function getStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined
}
