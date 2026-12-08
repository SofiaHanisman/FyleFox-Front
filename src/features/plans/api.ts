import { api } from '../../lib/api'

export type PlanId = 'free' | 'quote_check' | 'project_pass' | 'landlord' | 'landlord_pro' | 'starter' | 'growth' | 'business'
export type BillingPeriod = 'monthly' | 'yearly'

export interface Entitlements {
  maxProperties: number | null
  quoteAi: boolean
  projectDashboard: boolean
  invoiceCheck: boolean
  certificateReminders: boolean
  expenseExport: boolean
  complianceHub: boolean
  supplierChecks: boolean
  documentsPerMonth: number
  retentionMonths: number
  configurableChecks: boolean
  integrations: boolean
  exceptionReporting: boolean
  advancedReporting: boolean
  adminControls: boolean
  prioritySupport: boolean
  onboardingAssistance: boolean
}

export interface CurrentPlan {
  plan: PlanId
  name: string
  status: 'active' | 'trialing'
  billingPeriod: string | null
  pricePence: number | null
  startsAt: string | null
  endsAt: string | null
  entitlements: Entitlements
}

export async function fetchPlan(): Promise<CurrentPlan> {
  return (await api.get<CurrentPlan>('/plans/me')).data
}

export async function selectPlan({ plan, billingPeriod = 'monthly' }: { plan: PlanId; billingPeriod?: BillingPeriod }): Promise<CurrentPlan> {
  return (await api.put<CurrentPlan>('/plans/me', { plan, billingPeriod })).data
}

export async function startTrial(): Promise<CurrentPlan> {
  return (await api.post<CurrentPlan>('/plans/trial')).data
}
