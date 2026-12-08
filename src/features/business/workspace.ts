import { useSyncExternalStore } from 'react'

import { api } from '../../lib/api'

// The selected workspace (its owner's id). Null means the user's own workspace.
const STORAGE_KEY = 'fylfox.workspace'
const listeners = new Set<() => void>()

export function getWorkspaceId(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

export function setWorkspaceId(id: string | null): void {
  if (id) localStorage.setItem(STORAGE_KEY, id)
  else localStorage.removeItem(STORAGE_KEY)
  listeners.forEach((listener) => listener())
}

export function useWorkspaceId(): string | null {
  return useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, getWorkspaceId)
}

api.interceptors.request.use((config) => {
  const id = getWorkspaceId()
  if (id && config.url?.startsWith('/business/')) config.headers.set('X-Workspace-Id', id)
  return config
})
