import { api } from '../../lib/api'

export type ProjectStage = 'quote_accepted' | 'deposit_paid' | 'in_progress' | 'final_invoice' | 'paid'

export const PROJECT_STAGES: { id: ProjectStage; label: string }[] = [
  { id: 'quote_accepted', label: 'Quote accepted' },
  { id: 'deposit_paid', label: 'Deposit paid' },
  { id: 'in_progress', label: 'Work in progress' },
  { id: 'final_invoice', label: 'Final invoice' },
  { id: 'paid', label: 'Paid & warranty' },
]

export interface AgreedChange {
  id: string
  description: string
  amountPence: number
  agreedVia: 'email' | 'text' | 'call' | 'in_app'
  agreedOn: string
}

export interface Reminder {
  id: string
  title: string
  due: string | null
}

export type InvoicePriceReference = 'gas_combi_replacement' | 'standard_bathroom_renovation'

export interface InvoicePriceCheck {
  verdict: 'unclear'
  note: string
  reference: InvoicePriceReference | 'unsupported'
  scope: string | null
  low_pence: number | null
  high_pence: number | null
  average_pence: number | null
  comparison_total_pence: number | null
  difference_percent: number | null
  source_name: string | null
  source_url: string | null
  checked_on: string | null
  source_updated: string | null
  vat_basis: string | null
}

export interface InvoicePriceCheckRequest {
  reference: InvoicePriceReference
  scope_matches: boolean
}

export interface InvoiceReview {
  id: string
  fileName: string
  createdAt: string
  status: string
  model: string
  analysis: {
    currency: string | null
    invoice_number: string | null
    total_pence: number | null
    amount_due_pence: number | null
    due_on: string | null
    summary: string
    price_reference?: InvoicePriceReference | 'unsupported'
    price_scope_matches?: boolean
    price_check?: InvoicePriceCheck
    line_items: { description: string; total_pence: number | null }[]
    findings: { title: string; detail: string; evidence: string; source: 'ai' | 'calculation' }[]
  }
}

export interface ProjectCreate {
  propertyId?: string
  title: string
  location: string
  traderName: string
  quoteScope: string
  acceptedQuotePence: number
  startedOn: string | null
  completionDueOn: string | null
}

export interface Project {
  id: string
  propertyId: string | null
  status: string
  title: string
  location: string | null
  traderName: string | null
  startedOn: string | null
  completionDueOn: string | null
  stage: ProjectStage | null
  acceptedQuotePence: number | null
  paidPence: number
  changes: AgreedChange[]
  reminders: Reminder[]
  invoices: InvoiceReview[]
}

export async function fetchCurrentProject(): Promise<Project | null> {
  return (await api.get<Project | null>('/projects/current')).data
}

export async function createProject(project: ProjectCreate): Promise<Project> {
  return (await api.post<Project>('/projects', project)).data
}

export async function addChange(projectId: string, change: Omit<AgreedChange, 'id'>): Promise<Project> {
  return (await api.post<Project>(`/projects/${projectId}/changes`, change)).data
}

export interface PaymentCreate {
  amountPence: number
  kind: 'deposit' | 'stage' | 'final' | 'other'
  paidOn: string
}

export async function addPayment(projectId: string, payment: PaymentCreate): Promise<Project> {
  return (await api.post<Project>(`/projects/${projectId}/payments`, payment)).data
}

export async function startProject(projectId: string): Promise<Project> {
  return (await api.post<Project>(`/projects/${projectId}/start`)).data
}

export async function checkInvoicePrice(projectId: string, invoiceId: string, request: InvoicePriceCheckRequest): Promise<Project> {
  return (await api.post<Project>(`/projects/${projectId}/invoices/${invoiceId}/price-check`, request)).data
}

export async function submitInvoice(projectId: string, file: File): Promise<Project> {
  const form = new FormData()
  form.append('file', file)
  return (await api.post<Project>(`/projects/${projectId}/invoices`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })).data
}

/** What the homeowner should still owe: quote + agreed changes − payments. */
export function outstandingPence(project: Project): number | null {
  if (project.acceptedQuotePence === null) return null
  const changes = project.changes.reduce((sum, c) => sum + c.amountPence, 0)
  return project.acceptedQuotePence + changes - project.paidPence
}
