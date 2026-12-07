import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  addCertificate, addRepairReport, createProperty, deleteCertificate, fetchCertificates, fetchExpenses, fetchLandlordOverview,
  fetchRepairReports, fetchScorecards, setJobCategory, updateRepairStatus,
} from './api'

export const landlordKeys = {
  overview: ['landlord', 'overview'] as const,
  certificates: ['landlord', 'certificates'] as const,
  repairs: ['landlord', 'repairs'] as const,
  expenses: (taxYear: number | null) => ['landlord', 'expenses', taxYear] as const,
  scorecards: ['landlord', 'scorecards'] as const,
}

// A 403 means the plan lacks the feature; retrying cannot help.
const noRetry = { retry: false }

export function useLandlordOverview() {
  return useQuery({ queryKey: landlordKeys.overview, queryFn: fetchLandlordOverview })
}

export function useCreateProperty() {
  const client = useQueryClient()
  return useMutation({ mutationFn: createProperty, onSuccess: (overview) => client.setQueryData(landlordKeys.overview, overview) })
}

export function useCertificates() {
  return useQuery({ queryKey: landlordKeys.certificates, queryFn: fetchCertificates, ...noRetry })
}

export function useCertificateActions() {
  const client = useQueryClient()
  const onSuccess = (certificates: unknown) => {
    client.setQueryData(landlordKeys.certificates, certificates)
    void client.invalidateQueries({ queryKey: landlordKeys.overview })
  }
  return {
    add: useMutation({ mutationFn: addCertificate, onSuccess }),
    remove: useMutation({ mutationFn: deleteCertificate, onSuccess }),
  }
}

export function useRepairReports() {
  return useQuery({ queryKey: landlordKeys.repairs, queryFn: fetchRepairReports, ...noRetry })
}

export function useRepairActions() {
  const client = useQueryClient()
  const onSuccess = (reports: unknown) => {
    client.setQueryData(landlordKeys.repairs, reports)
    void client.invalidateQueries({ queryKey: landlordKeys.overview })
  }
  return {
    add: useMutation({ mutationFn: addRepairReport, onSuccess }),
    updateStatus: useMutation({ mutationFn: updateRepairStatus, onSuccess }),
  }
}

export function useExpenses(taxYear: number | null) {
  return useQuery({ queryKey: landlordKeys.expenses(taxYear), queryFn: () => fetchExpenses(taxYear), ...noRetry })
}

export function useSetJobCategory() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: setJobCategory,
    onSuccess: (report, { taxYear }) => {
      client.setQueryData(landlordKeys.expenses(taxYear), report)
      void client.invalidateQueries({ queryKey: landlordKeys.overview })
    },
  })
}

export function useScorecards() {
  return useQuery({ queryKey: landlordKeys.scorecards, queryFn: fetchScorecards, ...noRetry })
}