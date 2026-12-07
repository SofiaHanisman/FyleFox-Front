import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useCurrentUser } from '../auth/hooks'
import { fetchPlan, selectPlan } from './api'

export const planKeys = { current: ['plans', 'current'] as const }

export function usePlan() {
  const { data: user } = useCurrentUser()
  return useQuery({ queryKey: planKeys.current, queryFn: fetchPlan, enabled: !!user })
}

export function useSelectPlan() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: selectPlan,
    onSuccess: (plan) => {
      client.setQueryData(planKeys.current, plan)
      // Gated data may now be available (or hidden), so refetch it.
      void client.invalidateQueries({ queryKey: ['landlord'] })
    },
  })
}
