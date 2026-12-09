import { api } from '../../lib/api'

export type ScopeCheck = {
  item: string
  status: 'included' | 'missing' | 'not_mentioned' | 'extra_cost'
  note: string | null
}

export type QuoteSummaryQuote = {
  label: string
  file_name: string
  is_quote: boolean
  trader_name: string | null
  quoted_total: number | null
  vat_included: boolean | null
  price_check: { verdict: 'within_range' | 'looks_low' | 'looks_high' | 'unclear'; note: string }
  scope: ScopeCheck[]
  warranty: string | null
  deposit_percent: number | null
  deposit_note: string | null
  questions_to_ask: string[]
  line_item_count: number | null
  audit_facts: { vat_conflict: boolean; warranty_conflict: boolean; line_items_complete: boolean }
  audit_findings: { category: string; title: string; detail: string; evidence: string; source: string }[]
}

export type QuoteSummary = {
  job_type: string | null
  region: string | null
  quotes: QuoteSummaryQuote[]
  price_range: { low: number; typical_low: number; typical_high: number; high: number; basis: string } | null
  overall_note: string
  model: string
}

export async function getQuoteSummary(files: File[]): Promise<QuoteSummary> {
  const form = new FormData()
  files.forEach((file) => form.append('files', file))
  const { data } = await api.post<QuoteSummary>('/quotes/free-summary', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
export type CorrectableField = 'trader_name' | 'quoted_total' | 'vat_included' | 'deposit_percent' | 'warranty' | 'scope'

/** One value the user corrected by hand; the new value itself is already in the summary. */
export type QuoteCorrection = { label: string; field: CorrectableField; item?: string }

export async function recheckQuoteSummary(summary: QuoteSummary, corrections: QuoteCorrection[]): Promise<QuoteSummary> {
  const { data } = await api.post<QuoteSummary>('/quotes/free-summary/recheck', { summary, corrections })
  return data
}
