import type { PlanId } from './api'

export interface PlanInfo {
  id: PlanId
  name: string
  price: string
  period: string
  audience: string
  summary: string
  points: string[]
  accounts: ('homeowner' | 'landlord')[]
  badge?: string
}

export const PLAN_CATALOG: PlanInfo[] = [
  {
    id: 'free',
    name: 'Quote Check',
    price: 'Free',
    period: '',
    audience: 'Homeowners, landlords and individuals who need a quote comparison',
    summary: 'A quick, plain-English look at your quotes.',
    points: ['2-document drop-in upload (photo, PDF, email)', 'Side-by-side summary table', 'UK price check verdict', 'Top 3 things to ask'],
    accounts: ['homeowner', 'landlord'],
  },
  {
    id: 'quote_check',
    name: 'QuoteAI',
    price: '£8.99',
    period: '7-day non-recurring plan',
    audience: 'Homeowners and individuals stuck in negotiation, unsure how to decide, or managing several quotes',
    summary: 'Everything you need to compare quotes and talk to traders.',
    points: [
      'Up to 4 document upload',
      'Full line-by-line comparison and categorisation',
      'AI clarification and negotiation emails, written for you and ready to send',
      'Trader checks (Gas Safe, Companies House, trade body) · live data source pending',
      'Unlimited re-checks',
    ],
    accounts: ['homeowner', 'landlord'],
  },
  {
    id: 'project_pass',
    name: 'Project Pass',
    price: '£11.99',
    period: '/month',
    audience: 'Homeowners with a job in progress, moving on from Quote Check or QuoteAI',
    summary: 'Support from quote to final invoice.',
    points: ['Everything above', 'Project dashboard (limited to 1 property)', 'Message inbox', 'Log of agreed changes', 'AI final invoice check and reminders'],
    accounts: ['homeowner'],
    badge: 'Best for a live job',
  },
  {
    id: 'landlord',
    name: 'Landlord',
    price: '£14.99',
    period: '/month',
    audience: 'Small property owners and managers with repeat jobs',
    summary: 'Manage up to 10 properties.',
    points: ['Everything above', 'Manage up to 10 properties', 'Unlimited quote and invoice checks', 'Supplier and trader price history', 'Basic certificate and renewal reminders', 'Expense export for tax'],
    accounts: ['landlord'],
  },
  {
    id: 'landlord_pro',
    name: 'Landlord Pro',
    price: '£34.99',
    period: '/month',
    audience: 'Businesses with several properties, sites or staff',
    summary: 'Unlimited properties and the Compliance hub.',
    points: [
      'Everything above, with unlimited properties',
      'Compliance hub (certificate vault, repair response timers, landlord database and ombudsman readiness, EPC C planner)',
      'Repair reporting from tenants or staff',
      'Supplier scorecards',
      'MTD-ready expense categories',
      'Extra users',
    ],
    accounts: ['landlord'],
    badge: 'Compliance hub',
  },
]

export const PRICE_NOTE = 'All prices include VAT. Prices are to be confirmed.'
