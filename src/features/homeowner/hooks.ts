import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { addChange, addPayment, checkInvoicePrice, correctInvoice, createProject, extractFinalQuote, fetchCurrentProject, fetchProject, fetchProjects, finishProject, startProject, submitInvoice, updateFinalQuote, type AgreedChange, type InvoiceCorrection, type InvoicePriceCheckRequest, type PaymentCreate, type Project, type QuoteLineInput } from './api'

export const projectKeys = {
  current: ['projects', 'current'] as const,
  list: ['projects', 'list'] as const,
  detail: (projectId: string) => ['projects', 'detail', projectId] as const,
}

export function useCurrentProject() {
  return useQuery({ queryKey: projectKeys.current, queryFn: fetchCurrentProject })
}

export function useProjects() {
  return useQuery({ queryKey: projectKeys.list, queryFn: fetchProjects })
}

export function useProject(projectId: string) {
  return useQuery({ queryKey: projectKeys.detail(projectId), queryFn: () => fetchProject(projectId) })
}

export function useCreateProject() {
  const client = useQueryClient()
  return useMutation({ mutationFn: createProject, onSuccess: (project) => {
    client.setQueryData(projectKeys.current, project)
    return client.invalidateQueries({ queryKey: ['landlord', 'overview'] })
  } })
}

export function useProjectActions(projectId: string) {
  const client = useQueryClient()
  const onSuccess = (project: Project) => {
    client.setQueryData(projectKeys.detail(project.id), project)
    // Only replace the cached current job when this is it; past jobs can be edited from the jobs page.
    if (client.getQueryData<Project | null>(projectKeys.current)?.id === project.id) client.setQueryData(projectKeys.current, project)
    void client.invalidateQueries({ queryKey: ['projects'] })
    void client.invalidateQueries({ queryKey: ['landlord', 'overview'] })
  }
  const change = useMutation({ mutationFn: (data: Omit<AgreedChange, 'id'>) => addChange(projectId, data), onSuccess })
  const payment = useMutation({ mutationFn: (data: PaymentCreate) => addPayment(projectId, data), onSuccess })
  const invoice = useMutation({ mutationFn: (file: File) => submitInvoice(projectId, file), onSuccess })
  const start = useMutation({ mutationFn: () => startProject(projectId), onSuccess })
  const priceCheck = useMutation({
    mutationFn: ({ invoiceId, request }: { invoiceId: string; request: InvoicePriceCheckRequest }) => checkInvoicePrice(projectId, invoiceId, request),
    onSuccess,
  })
  const finalQuote = useMutation({ mutationFn: (lines: QuoteLineInput[]) => updateFinalQuote(projectId, lines), onSuccess })
  // Reading a quote only prefills the editor, so it doesn't update the cached project.
  const extractQuote = useMutation({ mutationFn: (file: File) => extractFinalQuote(projectId, file) })
  const correction = useMutation({
    mutationFn: ({ invoiceId, data }: { invoiceId: string; data: InvoiceCorrection }) => correctInvoice(projectId, invoiceId, data),
    onSuccess,
  })
  const finish = useMutation({ mutationFn: () => finishProject(projectId), onSuccess })
  return { change, payment, invoice, start, priceCheck, finalQuote, extractQuote, correction, finish }
}
