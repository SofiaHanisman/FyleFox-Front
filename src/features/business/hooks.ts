import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useCurrentUser } from '../auth/hooks'
import * as api from './api'
import { setWorkspaceId, useWorkspaceId } from './workspace'

// A 403 means the plan or role lacks the feature; retrying cannot help.
const noRetry = { retry: false }

function useKey(...parts: unknown[]) {
  return ['business', useWorkspaceId(), ...parts]
}

/** Invalidates every workspace query after a change, since checks re-run across documents. */
function useWorkspaceMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const client = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => client.invalidateQueries({ queryKey: ['business'] }) })
}

export function useWorkspaces() {
  const { data: user } = useCurrentUser()
  return useQuery({ queryKey: ['business', 'workspaces', user?.id], queryFn: api.fetchWorkspaces, enabled: !!user })
}

/** The workspace the user is looking at: the selected one, or the first available. */
export function useActiveWorkspace() {
  const selected = useWorkspaceId()
  const { data, ...rest } = useWorkspaces()
  const stale = !!data && !!selected && !data.some((space) => space.ownerId === selected)
  // A removed membership leaves a stale selection that the API would reject.
  useEffect(() => { if (stale) setWorkspaceId(null) }, [stale])
  const active = data?.find((space) => space.ownerId === selected) ?? data?.[0] ?? null
  return { ...rest, workspaces: data, active }
}

export const useDashboard = () => useQuery({ queryKey: useKey('dashboard'), queryFn: api.fetchDashboard, ...noRetry })
export const useUsage = (enabled: boolean) => useQuery({ queryKey: useKey('usage'), queryFn: api.fetchUsage, enabled, ...noRetry })
export const useDocuments = (filters: api.DocumentFilters) =>
  useQuery({ queryKey: useKey('documents', filters), queryFn: () => api.fetchDocuments(filters), ...noRetry })
export const useDocument = (id: string) => useQuery({ queryKey: useKey('document', id), queryFn: () => api.fetchDocument(id), ...noRetry })
export const useExceptions = (params: { status?: api.ExceptionStatus | ''; documentId?: string }) =>
  useQuery({ queryKey: useKey('exceptions', params), queryFn: () => api.fetchExceptions(params), ...noRetry })
export const useSettings = () => useQuery({ queryKey: useKey('settings'), queryFn: api.fetchSettings, ...noRetry })
export const useDataProcessing = () => useQuery({ queryKey: useKey('dpa'), queryFn: api.fetchDataProcessing, ...noRetry })
export const useMembers = (enabled: boolean) => useQuery({ queryKey: useKey('members'), queryFn: api.fetchMembers, enabled, ...noRetry })
export const useAuditLog = (enabled: boolean) => useQuery({ queryKey: useKey('audit'), queryFn: api.fetchAuditLog, enabled, ...noRetry })
export const useIntegrations = (enabled: boolean) => useQuery({ queryKey: useKey('integrations'), queryFn: api.fetchIntegrations, enabled, ...noRetry })
export const useSupport = (enabled: boolean) => useQuery({ queryKey: useKey('support'), queryFn: api.fetchSupport, enabled, ...noRetry })
export const usePartner = () => useQuery({ queryKey: ['business', 'partner'], queryFn: api.fetchPartner })
export const useReferral = () => useQuery({ queryKey: ['business', 'referral'], queryFn: api.fetchReferral })
export const usePilot = () => useQuery({ queryKey: ['business', 'pilot'], queryFn: api.fetchPilot })

export const useUpload = () => useWorkspaceMutation(api.uploadDocuments)
export const useAddManual = () => useWorkspaceMutation(api.addManualDocument)
export const useLoadSamples = () => useWorkspaceMutation(api.loadSamples)
export const useReview = () => useWorkspaceMutation(api.reviewDocument)
export const useDeleteDocument = () => useWorkspaceMutation(api.deleteDocument)
export const useDecide = () => useWorkspaceMutation(api.decideException)
export const useSaveSettings = () => useWorkspaceMutation(api.saveSettings)
export const useAcceptDpa = () => useWorkspaceMutation(api.acceptDpa)
export const useInvite = () => useWorkspaceMutation(api.inviteMember)
export const useSetMemberRole = () => useWorkspaceMutation(api.setMemberRole)
export const useRemoveMember = () => useWorkspaceMutation(api.removeMember)
export const useConnect = () => useWorkspaceMutation(api.connectIntegration)
export const useDisconnect = () => useWorkspaceMutation(api.disconnectIntegration)
export const useSync = () => useWorkspaceMutation(api.syncIntegration)
export const useRequestSupport = () => useWorkspaceMutation(api.requestSupport)
export const useJoinPartner = () => useWorkspaceMutation(api.joinPartner)
export const useApplyReferral = () => useWorkspaceMutation(api.applyReferral)

export function useJoinPilot() {
  const client = useQueryClient()
  return useMutation({ mutationFn: api.joinPilot, onSuccess: (status) => client.setQueryData(['business', 'pilot'], status) })
}
