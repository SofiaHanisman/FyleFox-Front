import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { addChange, addPayment, checkInvoicePrice, createProject, fetchCurrentProject, startProject, submitInvoice, type AgreedChange, type InvoicePriceCheckRequest, type PaymentCreate, type Project } from './api'

export const projectKeys = {
  current: ['projects', 'current'] as const,
}

export function useCurrentProject() {
  return useQuery({ queryKey: projectKeys.current, queryFn: fetchCurrentProject })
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
    client.setQueryData(projectKeys.current, project)
    void client.invalidateQueries({ queryKey: projectKeys.current })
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
  return { change, payment, invoice, start, priceCheck }
}
