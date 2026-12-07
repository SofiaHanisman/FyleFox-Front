import { api } from '../../lib/api'

export type PlanId = 'free' | 'quote_check' | 'project_pass' | 'landlord' | 'landlord_pro'

export interface Entitlements {
  maxProperties: number | null
  quoteAi: boolean
  projectDashboard: boolean
  invoiceCheck: boolean
  certificateReminders: boolean
  expenseExport: boolean
  complianceHub: boolean
}

export interface CurrentPlan {
  plan: PlanId
  name: string
  endsAt: string | null
  entitlements: Entitlements
}

export async function fetchPlan(): Promise<CurrentPlan> {
  return (await api.get<CurrentPlan>('/plans/me')).data
}

export async function selectPlan(plan: PlanId): Promise<CurrentPlan> {
  return (await api.put<CurrentPlan>('/plans/me', { plan })).data
}
