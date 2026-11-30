// Types mirror the jobs / job_changes / messages / reminders tables in db/schema.sql.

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

export interface Message {
  id: string
  direction: 'outbound' | 'inbound'
  body: string
  sentAt: string
}

export interface Reminder {
  id: string
  title: string
  due: string
}

export interface Project {
  id: string
  title: string
  location: string
  traderName: string
  startedOn: string
  completionDueOn: string
  stage: ProjectStage
  acceptedQuotePence: number
  paidPence: number
  changes: AgreedChange[]
  messages: Message[]
  unreadMessages: number
  reminders: Reminder[]
  invoiceEmail: string
  pass: { name: string; endsOn: string; extendPricePence: number }
}

// Sample data until the projects API exists.
const SAMPLE_PROJECT: Project = {
  id: 'sample-boiler',
  title: 'Boiler replacement',
  location: 'your home',
  traderName: 'Hughes Heating',
  startedOn: '2026-11-16',
  completionDueOn: '2026-12-11',
  stage: 'in_progress',
  acceptedQuotePence: 320_000,
  paidPence: 96_000,
  changes: [
    { id: 'c1', description: 'Extra radiator valve', amountPence: 8_500, agreedVia: 'text', agreedOn: '2026-11-20' },
    { id: 'c2', description: 'Labour reduced after negotiation', amountPence: -15_000, agreedVia: 'email', agreedOn: '2026-11-12' },
  ],
  messages: [
    { id: 'm1', direction: 'outbound', body: 'Could you look at £150 off the labour?', sentAt: '2026-11-11T09:12:00Z' },
    { id: 'm2', direction: 'inbound', body: 'Happy to do that if we start on the 16th.', sentAt: '2026-11-11T14:40:00Z' },
  ],
  unreadMessages: 1,
  reminders: [
    { id: 'r1', title: 'Completion due', due: '11 Dec 2026' },
    { id: 'r2', title: 'Get gas safety certificate', due: 'on completion' },
    { id: 'r3', title: 'Register boiler warranty', due: 'within 30 days' },
  ],
  invoiceEmail: 'boiler-replacement@inbox.example.com',
  pass: { name: 'Project Pass', endsOn: '2027-01-29', extendPricePence: 499 },
}

export async function fetchCurrentProject(): Promise<Project> {
  // TODO: replace with `(await api.get<Project>('/projects/current')).data`
  return SAMPLE_PROJECT
}

/** What the homeowner should still owe: quote + agreed changes − payments. */
export function outstandingPence(project: Project): number {
  const changes = project.changes.reduce((sum, c) => sum + c.amountPence, 0)
  return project.acceptedQuotePence + changes - project.paidPence
}
