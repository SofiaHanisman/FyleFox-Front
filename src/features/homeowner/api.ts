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

export type ComparisonStatus = 'matches' | 'over' | 'under' | 'not_invoiced' | 'not_agreed' | 'unclear'

export interface ComparisonRow {
  ref: string | null
  kind: 'quote' | 'change' | 'invoice'
  description: string
  agreed_pence: number | null
  invoiced_pence: number | null
  invoice_lines: string[]
  status: ComparisonStatus
  /** AI reasons for each match (or "matched by you"). */
  reasons?: string[]
  /** Server calculation behind the status. */
  calculation?: string | null
  /** Whether the matched amounts are printed in the document's text; null when it couldn't be checked. */
  in_document?: boolean | null
  edited?: boolean
}

export type LineMatch = 'item' | 'several_items' | 'not_in_quote' | 'unclear'

export interface InvoiceLine {
  description: string
  total_pence: number | null
  match?: LineMatch
  matches_ref?: string | null
  match_reason?: string | null
  in_document?: boolean | null
  edited?: boolean
}

export interface InvoiceCorrection {
  lines: { description: string; totalPence: number | null; match: LineMatch; matchesRef: string | null }[]
  totalPence: number | null
  amountDuePence: number | null
}

/** Invoice compared line by line with the final quote (accepted quote lines + agreed changes). */
export interface FinalQuoteComparison {
  final_quote_pence: number | null
  invoice_total_pence: number | null
  difference_pence: number | null
  itemised: boolean
  rows: ComparisonRow[]
}

export interface QuoteLine {
  id: string
  description: string
  totalPence: number | null
}

export interface QuoteLineInput {
  description: string
  totalPence: number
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
    comparison?: FinalQuoteComparison | null
    /** Server arithmetic on the AI-read amounts; not AI output. */
    read_check?: { status: 'consistent' | 'inconsistent' | 'not_checked'; passed: string[]; failed: string[]; document_text?: 'checked' | 'unavailable' } | null
    user_checked?: boolean
    vat_added_pence?: number | null
    line_items: InvoiceLine[]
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
  /** Accepted quote plus agreed changes. */
  finalQuotePence: number | null
  quoteLines: QuoteLine[]
  paidPence: number
  changes: AgreedChange[]
  reminders: Reminder[]
  invoices: InvoiceReview[]
}

/** One row in the jobs list. */
export interface ProjectSummary {
  id: string
  title: string
  location: string | null
  traderName: string | null
  status: string
  isCurrent: boolean
  createdAt: string
  startedOn: string | null
  completionDueOn: string | null
  finalQuotePence: number | null
  paidPence: number
  invoiceCount: number
  flaggedInvoiceCount: number
}

export async function fetchProjects(): Promise<ProjectSummary[]> {
  return (await api.get<ProjectSummary[]>('/projects')).data
}

export async function fetchProject(projectId: string): Promise<Project> {
  return (await api.get<Project>(`/projects/${projectId}`)).data
}

/** Moves the job into past jobs. */
export async function finishProject(projectId: string): Promise<Project> {
  return (await api.post<Project>(`/projects/${projectId}/finish`)).data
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

export interface ExtractedQuote {
  isQuote: boolean
  currency: string | null
  totalPence: number | null
  lines: { description: string; totalPence: number | null }[]
  note: string | null
}

/** Reads line items from an uploaded quote to prefill the final quote. Nothing is saved. */
export async function extractFinalQuote(projectId: string, file: File): Promise<ExtractedQuote> {
  const form = new FormData()
  form.append('file', file)
  return (await api.post<ExtractedQuote>(`/projects/${projectId}/final-quote/extract`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })).data
}

/** Replaces the accepted quote's line items; their sum becomes the accepted quote total. */
export async function updateFinalQuote(projectId: string, lines: QuoteLineInput[]): Promise<Project> {
  return (await api.put<Project>(`/projects/${projectId}/final-quote`, { lines })).data
}

export async function startProject(projectId: string): Promise<Project> {
  return (await api.post<Project>(`/projects/${projectId}/start`)).data
}

/** Saves the homeowner's checked lines and totals; the server recalculates the comparison without AI. */
export async function correctInvoice(projectId: string, invoiceId: string, correction: InvoiceCorrection): Promise<Project> {
  return (await api.put<Project>(`/projects/${projectId}/invoices/${invoiceId}/checked`, correction)).data
}

/** Final quote items with the refs the server uses: Q1… for quote lines, C1… for agreed changes. */
export function finalQuoteItems(project: Project) {
  return [
    ...project.quoteLines.map((line, index) => ({ ref: `Q${index + 1}`, kind: 'quote' as const, description: line.description, amountPence: line.totalPence })),
    ...project.changes.map((change, index) => ({ ref: `C${index + 1}`, kind: 'change' as const, description: change.description, amountPence: change.amountPence })),
  ]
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
