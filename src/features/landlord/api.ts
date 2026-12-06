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