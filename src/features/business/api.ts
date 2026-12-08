import { api } from '../../lib/api'
import type { Entitlements } from '../plans/api'
import './workspace'

export type DocType = 'invoice' | 'purchase_order' | 'credit_note' | 'delivery_note' | 'supplier_statement'
export type Role = 'owner' | 'admin' | 'reviewer' | 'viewer'
export type MemberRole = Exclude<Role, 'owner'>
export type ExceptionStatus = 'open' | 'approved' | 'queried' | 'resolved'
export type Provider = 'xero' | 'quickbooks' | 'sage' | 'freeagent'

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  invoice: 'Invoice',
  purchase_order: 'Purchase order',
  credit_note: 'Credit note',
  delivery_note: 'Delivery note',
  supplier_statement: 'Supplier statement',
}

export interface Workspace { ownerId: string; name: string; role: Role }

export interface DocumentLine {
  description: string
  quantity: string | number | null
  unitPricePence: number | null
  totalPence: number | null
}

export interface DocumentFields {
  docType: DocType
  supplierName: string | null
  reference: string | null
  relatedReference: string | null
  issueDate: string | null
  dueDate: string | null
  netPence: number | null
  vatPence: number | null
  totalPence: number | null
  lines: DocumentLine[]
}

export const EMPTY_DOCUMENT: DocumentFields = {
  docType: 'invoice', supplierName: null, reference: null, relatedReference: null, issueDate: null, dueDate: null,
  netPence: null, vatPence: null, totalPence: null, lines: [],
}

export interface SupplierDocument extends DocumentFields {
  id: string
  status: 'needs_review' | 'confirmed'
  source: 'upload' | 'sample' | 'manual'
  fileName: string | null
  mimeType: string | null
  sizeBytes: number | null
  hasFile: boolean
  confidence: Record<string, number>
  correctionsCount: number
  uploadedAt: string
  reviewedAt: string | null
  exportedAt: string | null
  retainUntil: string
  openExceptions: number
}

export interface SupplierException {
  id: string
  documentId: string
  docType: DocType
  supplierName: string | null
  documentReference: string | null
  relatedDocumentId: string | null
  relatedReference: string | null
  checkCode: string
  severity: 'high' | 'medium' | 'low'
  title: string
  explanation: string
  amountPence: number | null
  status: ExceptionStatus
  outcomeNote: string | null
  helpful: boolean | null
  decidedByName: string | null
  decidedAt: string | null
  createdAt: string
}

export interface CheckSettings {
  checkDuplicates: boolean
  checkPurchaseOrders: boolean
  checkCreditNotes: boolean
  checkDeliveries: boolean
  checkStatements: boolean
  checkArithmetic: boolean
  priceTolerancePercent: string | number
  duplicateWindowDays: number
  approvalThresholdPence: number | null
  retentionMonths: number | null
}

export interface WorkspaceSettings extends CheckSettings {
  configurable: boolean
  maxRetentionMonths: number
  dpaAcceptedAt: string | null
  planName: string
  entitlements: Entitlements
}

export interface Usage {
  plan: string
  planName: string
  periodStart: string
  periodEnd: string
  documentsUsed: number
  allowance: number
  overageDocuments: number
  overagePence: number
  trial: boolean
  trialLimit: number | null
  trialEndsAt: string | null
  canUpload: boolean
}

export interface PilotMetrics {
  documentsProcessed: number
  documentsReviewed: number
  correctionsPerDocument: number | null
  alertsRaised: number
  alertsRated: number
  helpfulAlerts: number
  usefulAlertRate: number | null
  medianHoursToDecision: number | null
  processingCostPerDocumentPence: number | null
}

export interface Dashboard {
  processedThisMonth: number
  awaitingReview: number
  openExceptions: number
  exported: number
  recentExceptions: SupplierException[]
  volumes: { month: string; documents: number; exceptions: number }[]
  suppliers: { supplier: string; documents: number; invoicedPence: number; creditedPence: number; openExceptions: number }[]
  recurringMismatches: { supplier: string; checkCode: string; title: string; count: number }[] | null
  usage: Usage
  metrics: PilotMetrics
}

export interface Member { id: string; email: string; fullName: string | null; role: MemberRole; invitedAt: string; joinedAt: string | null }
export interface Integration { provider: Provider; name: string; connected: boolean; connectedAt: string | null; lastSyncAt: string | null; exportedCount: number }
export interface SyncResult { provider: Provider; exported: number; waitingOnExceptions: number; waitingOnReview: number }
export interface AuditEvent { action: string; detail: string | null; actorName: string | null; createdAt: string }
export interface SupportRequest {
  id: string
  kind: 'support' | 'onboarding'
  subject: string
  priority: 'standard' | 'priority'
  preferredDate: string | null
  status: 'open' | 'closed'
  responseTarget: string
  createdAt: string
}
export interface DataProcessing {
  acceptedAt: string | null
  acceptedByName: string | null
  dataRegion: string
  retentionMonths: number
  subProcessors: { name: string; purpose: string; location: string }[]
}
export interface Partner {
  firmName: string
  code: string
  commissionPercent: number
  monthlyCommissionPence: number
  clients: { name: string; plan: string | null; monthlyPence: number; commissionPence: number; joinedAt: string; hasWorkspaceAccess: boolean }[]
}
export interface Referral { firmName: string; appliedAt: string }
export interface PilotStatus {
  places: number
  placesLeft: number
  enrolled: boolean
  joinedAt: string | null
  pilotEndsAt: string | null
  discountEndsAt: string | null
  currentPricing: 'free' | 'half_price' | 'full_price' | null
}

export interface DocumentFilters {
  q?: string
  doc_type?: DocType | ''
  status?: 'needs_review' | 'confirmed' | ''
  date_from?: string
  date_to?: string
  min_total?: number
  max_total?: number
}

const clean = (filters: object) => Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value !== undefined))

export const fetchWorkspaces = async () => (await api.get<Workspace[]>('/business/workspaces')).data
export const fetchDashboard = async () => (await api.get<Dashboard>('/business/dashboard')).data
export const fetchUsage = async () => (await api.get<Usage>('/business/usage')).data
export const fetchDocuments = async (filters: DocumentFilters) =>
  (await api.get<SupplierDocument[]>('/business/documents', { params: clean(filters) })).data
export const fetchDocument = async (id: string) => (await api.get<SupplierDocument>(`/business/documents/${id}`)).data
export async function uploadDocuments({ files, docType }: { files: File[]; docType: DocType | '' }): Promise<SupplierDocument[]> {
  const form = new FormData()
  files.forEach((file) => form.append('files', file))
  if (docType) form.append('doc_type', docType)
  return (await api.post<SupplierDocument[]>('/business/documents', form, { headers: { 'Content-Type': 'multipart/form-data' } })).data
}
export const addManualDocument = async (fields: DocumentFields) => (await api.post<SupplierDocument>('/business/documents/manual', fields)).data
export const loadSamples = async () => (await api.post<SupplierDocument[]>('/business/documents/samples')).data
export const reviewDocument = async ({ id, fields }: { id: string; fields: DocumentFields }) =>
  (await api.put<SupplierDocument>(`/business/documents/${id}`, fields)).data
export const deleteDocument = async (id: string) => { await api.delete(`/business/documents/${id}`) }

export const fetchExceptions = async (params: { status?: ExceptionStatus | ''; documentId?: string }) =>
  (await api.get<SupplierException[]>('/business/exceptions', { params: clean({ status: params.status, document_id: params.documentId }) })).data
export const decideException = async ({ id, ...decision }: { id: string; status: Exclude<ExceptionStatus, 'open'>; note: string | null; helpful: boolean | null }) =>
  (await api.put<SupplierException>(`/business/exceptions/${id}`, decision)).data

export const fetchSettings = async () => (await api.get<WorkspaceSettings>('/business/settings')).data
export const saveSettings = async (settings: CheckSettings) => (await api.put<WorkspaceSettings>('/business/settings', settings)).data
export const fetchDataProcessing = async () => (await api.get<DataProcessing>('/business/data-processing')).data
export const acceptDpa = async () => (await api.post<DataProcessing>('/business/data-processing/accept')).data

export const fetchMembers = async () => (await api.get<Member[]>('/business/members')).data
export const inviteMember = async (data: { email: string; role: MemberRole }) => (await api.post<Member[]>('/business/members', data)).data
export const setMemberRole = async ({ id, role }: { id: string; role: MemberRole }) => (await api.put<Member[]>(`/business/members/${id}`, { role })).data
export const removeMember = async (id: string) => (await api.delete<Member[]>(`/business/members/${id}`)).data
export const fetchAuditLog = async () => (await api.get<AuditEvent[]>('/business/audit-log')).data

export const fetchIntegrations = async () => (await api.get<Integration[]>('/business/integrations')).data
export const connectIntegration = async (provider: Provider) => (await api.post<Integration[]>(`/business/integrations/${provider}`)).data
export const disconnectIntegration = async (provider: Provider) => (await api.delete<Integration[]>(`/business/integrations/${provider}`)).data
export const syncIntegration = async (provider: Provider) => (await api.post<SyncResult>(`/business/integrations/${provider}/sync`)).data

export const fetchSupport = async () => (await api.get<SupportRequest[]>('/business/support')).data
export const requestSupport = async (data: { kind: 'support' | 'onboarding'; subject: string; message: string | null; preferredDate: string | null }) =>
  (await api.post<SupportRequest[]>('/business/support', data)).data

export const fetchPartner = async () => (await api.get<Partner | null>('/business/partner')).data
export const joinPartner = async (firmName: string) => (await api.post<Partner>('/business/partner', { firmName })).data
export const fetchReferral = async () => (await api.get<Referral | null>('/business/referral')).data
export const applyReferral = async (code: string) => (await api.post<Referral>('/business/referral', { code })).data
export const fetchPilot = async () => (await api.get<PilotStatus>('/business/pilot')).data
export const joinPilot = async () => (await api.post<PilotStatus>('/business/pilot')).data

/** Downloads through the API so the auth cookie and workspace header are sent. */
export async function download(path: string, fileName: string): Promise<void> {
  const { data } = await api.get<Blob>(path, { responseType: 'blob' })
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
