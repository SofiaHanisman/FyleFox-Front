import { useQuery } from '@tanstack/react-query'

import { fetchCurrentProject } from './api'

export const projectKeys = {
  current: ['projects', 'current'] as const,
}

export function useCurrentProject() {
  return useQuery({ queryKey: projectKeys.current, queryFn: fetchCurrentProject })
}
