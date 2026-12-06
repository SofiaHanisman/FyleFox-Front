import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { createProperty, fetchLandlordOverview } from './api'

export const landlordKeys = { overview: ['landlord', 'overview'] as const }

export function useLandlordOverview() {
  return useQuery({ queryKey: landlordKeys.overview, queryFn: fetchLandlordOverview })
}

export function useCreateProperty() {
  const client = useQueryClient()
  return useMutation({ mutationFn: createProperty, onSuccess: (overview) => client.setQueryData(landlordKeys.overview, overview) })
}