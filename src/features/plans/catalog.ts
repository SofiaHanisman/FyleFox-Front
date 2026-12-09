import type { AccountType } from '../auth/api'
import type { PlanId } from './api'

export interface PlanInfo {
  id: PlanId
  name: string
  price: string
  period: string
  audience: string
  summary: string
  points: string[]
  accounts: AccountType[]
  badge?: string
  /** Annual price (10 months charged), when the plan can be paid yearly. */
  yearlyPrice?: string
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
  {
    id: 'starter',
    name: 'Starter',
    price: '£39',
    period: '/month',
    yearlyPrice: '£390',
    audience: 'Small teams checking up to 150 supplier documents a month',
    summary: 'Upload, catalogue and check supplier invoices.',
    points: ['150 documents / month', 'Upload and catalogue', 'Core invoice checks', 'Search and filters', 'Unlimited team members', '12-month retention'],
    accounts: ['business'],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '£89',
    period: '/month',
    yearlyPrice: '£890',
    audience: 'Finance teams with regular purchase orders and credit notes',
    summary: 'Your own checks, accounting export and exception reports.',
    points: ['500 documents / month', 'Everything in Starter', 'Configurable checks', 'Accounting integrations', 'Exception reporting', '24-month retention'],
    accounts: ['business'],
    badge: 'Most relevant',
  },
  {
    id: 'business',
    name: 'Business',
    price: '£199',
    period: '/month',
    yearlyPrice: '£1,990',
    audience: 'Busier finance teams that need roles, reporting and support',
    summary: 'Admin controls, extended retention and priority support.',
    points: ['1,500 documents / month', 'Everything in Growth', 'Advanced admin controls and audit log', 'Extended retention (6 years) and supplier reporting', 'Priority support', 'Onboarding assistance'],
    accounts: ['business'],
  },
]

export const BUSINESS_TERMS = [
  ['Overage', '£0.09 per document above the plan allowance.'],
  ['Annual payment', 'Two months free when you pay yearly.'],
  ['Free trial', '14 days, 50 documents, no card needed.'],
  ['Pilot pricing', 'First five businesses: free during a 6-week pilot, then 50% off for 12 months.'],
  ['Accountant partners', '20% recurring referral commission, or access to each client’s workspace.'],
] as const

export const PRICE_NOTE = 'All prices include VAT. Prices are to be confirmed.'
