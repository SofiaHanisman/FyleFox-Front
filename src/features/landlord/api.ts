import { api } from '../../lib/api'
import type { Project, Reminder } from '../homeowner/api'

export interface PropertySummary {
  id: string
  address: string
  propertyType: string | null
  bedrooms: number | null
  openJobs: number
  spendPence: number
  repairSpendPence: number
}

export interface PropertyCreate {
  addressLine1: string
  town: string | null
  postcode: string | null
  propertyType: string | null
  bedrooms: number | null
}

export interface LandlordOverview {
  properties: PropertySummary[]
  projects: Project[]
  traders: { id: string; name: string; trade: string | null; jobs: number; invoicesToReview: number }[]
  certificates: { id: string; propertyId: string; address: string; certType: string; expiresOn: string | null; epcRating: string | null }[]
  events: Reminder[]
  actions: { id: string; title: string; detail: string | null; projectId: string | null }[]
  taxYear: string
  taxYearStartsOn: string
  paidThisTaxYearPence: number
  repairSpendPence: number
  openJobs: number
  certificatesDue: number
  repairTimers: number
  propertiesBelowEpcC: number
}

export async function fetchLandlordOverview(): Promise<LandlordOverview> {
  return (await api.get<LandlordOverview>('/landlord/overview')).data
}

export async function createProperty(data: PropertyCreate): Promise<LandlordOverview> {
  return (await api.post<LandlordOverview>('/landlord/properties', data)).data
}

export type CertType = 'gas_safety' | 'eicr' | 'epc' | 'smoke_co_alarms' | 'other'
export type RepairCategory = 'damp_mould' | 'leak' | 'heating' | 'electrical' | 'pests' | 'other'
export type RepairUrgency = 'emergency' | 'urgent' | 'routine'
export type RepairStatus = 'reported' | 'acknowledged' | 'investigate' | 'repair' | 'closed'
export type TaxCategory = 'repairs_maintenance' | 'safety_certificates' | 'professional_fees' | 'improvement' | 'other'

export interface Certificate {
  id: string
  propertyId: string
  address: string
  certType: CertType
  issuedOn: string | null
  expiresOn: string | null
  epcRating: string | null
  engineerName: string | null
  notes: string | null
  remindDaysBefore: number
  status: 'valid' | 'due_soon' | 'expired' | 'no_expiry'
}

export interface CertificateCreate {
  propertyId: string
  certType: CertType
  issuedOn: string | null
  expiresOn: string | null
  epcRating: string | null
  engineerName: string | null
  notes: string | null
}

export interface RepairReport {
  id: string
  reference: string
  propertyId: string
  address: string
  category: RepairCategory
  description: string
  urgency: RepairUrgency
  accessPreference: string | null
  status: RepairStatus
  reportedAt: string
  respondBy: string | null
  closedAt: string | null
  overdue: boolean
  events: { status: RepairStatus; note: string | null; createdAt: string }[]
}

export interface RepairReportCreate {
  propertyId: string
  category: RepairCategory
  description: string
  urgency: RepairUrgency
  accessPreference: string | null
}

export interface ExpenseReport {
  taxYear: string
  startsOn: string
  endsOn: string
  totalPence: number
  confirmedByCategory: Record<string, number>
  unconfirmedPence: number
  lines: {
    paymentId: string
    jobId: string
    paidOn: string
    property: string | null
    jobTitle: string
    traderName: string | null
    kind: string
    amountPence: number
    taxCategory: TaxCategory | null
    categoryConfirmed: boolean
  }[]
}

export interface TraderScorecard {
  id: string
  name: string
  trade: string | null
  jobs: number
  acceptedPence: number
  paidPence: number
  changesCount: number
  changesPence: number
  invoicesChecked: number
  invoicesWithIssues: number
}

export const fetchCertificates = async () => (await api.get<Certificate[]>('/landlord/certificates')).data
export const addCertificate = async (data: CertificateCreate) => (await api.post<Certificate[]>('/landlord/certificates', data)).data
export const deleteCertificate = async (id: string) => (await api.delete<Certificate[]>(`/landlord/certificates/${id}`)).data
export const fetchRepairReports = async () => (await api.get<RepairReport[]>('/landlord/repair-reports')).data
export const addRepairReport = async (data: RepairReportCreate) => (await api.post<RepairReport[]>('/landlord/repair-reports', data)).data
export const updateRepairStatus = async ({ id, status, note }: { id: string; status: RepairStatus; note: string | null }) =>
  (await api.post<RepairReport[]>(`/landlord/repair-reports/${id}/status`, { status, note })).data
export const fetchExpenses = async (taxYear: number | null) =>
  (await api.get<ExpenseReport>('/landlord/expenses', { params: { tax_year: taxYear ?? undefined } })).data
export const setJobCategory = async ({ jobId, taxCategory, taxYear }: { jobId: string; taxCategory: TaxCategory; taxYear: number | null }) =>
  (await api.put<ExpenseReport>(`/landlord/expenses/jobs/${jobId}`, { taxCategory }, { params: { tax_year: taxYear ?? undefined } })).data
export const fetchScorecards = async () => (await api.get<TraderScorecard[]>('/landlord/trader-scorecards')).data

/** Downloads the CSV through the API so the auth cookie is sent. */
export async function downloadExpensesCsv(taxYear: number | null): Promise<void> {
  const { data } = await api.get<Blob>('/landlord/expenses.csv', { params: { tax_year: taxYear ?? undefined }, responseType: 'blob' })
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = 'expenses.csv'
  link.click()
  URL.revokeObjectURL(url)
}