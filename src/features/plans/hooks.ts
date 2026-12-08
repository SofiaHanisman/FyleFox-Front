import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useCurrentUser } from '../auth/hooks'
import { fetchPlan, selectPlan, startTrial } from './api'

export const planKeys = { current: ['plans', 'current'] as const }

export function usePlan() {
  const { data: user } = useCurrentUser()
  return useQuery({ queryKey: planKeys.current, queryFn: fetchPlan, enabled: !!user })
}

function usePlanMutation<T>(mutationFn: (input: T) => ReturnType<typeof fetchPlan>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (plan) => {
      client.setQueryData(planKeys.current, plan)
      // Gated data may now be available (or hidden), so refetch it.
      void client.invalidateQueries({ queryKey: ['landlord'] })
      void client.invalidateQueries({ queryKey: ['business'] })
    },
  })
}

export function useSelectPlan() {
  return usePlanMutation(selectPlan)
}

export function useStartTrial() {
  return usePlanMutation<void>(() => startTrial())
}
