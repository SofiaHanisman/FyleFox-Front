import type { QuoteSummary } from './api'

/**
 * Sample result for previewing the summary page in development (/free-summary?demo).
 * Made-up traders and figures; never shown in production builds.
 */
export const DEMO_SUMMARY: QuoteSummary = {
  job_type: 'Boiler replacement',
  region: 'Leeds',
  model: 'demo',
  overall_note:
    'Quote A is the more complete of the two: it includes removal of the old boiler and a magnetic filter. Quote B is cheaper but leaves out the flue and parts, and asks for a 50% deposit. Ask Quote B to confirm what is included before comparing prices.',
  price_range: {
    low: 1800,
    typical_low: 2400,
    typical_high: 3400,
    high: 4200,
    basis: 'Assumes a like-for-like gas combi swap in a typical 3-bed house.',
  },
  quotes: [
    {
      label: 'A',
      file_name: 'example-heating-quote.pdf',
      is_quote: true,
      trader_name: 'Example Heating Ltd',
      quoted_total: 2784,
      vat_included: true,
      price_check: { verdict: 'within_range', note: 'In line with a standard combi replacement.' },
      scope: [
        { item: 'Removal & disposal', status: 'included', note: null },
        { item: 'Flue & parts', status: 'included', note: null },
        { item: 'Magnetic filter', status: 'included', note: null },
        { item: 'System flush', status: 'not_mentioned', note: null },
      ],
      warranty: '7 years manufacturer warranty',
      deposit_percent: 25,
      deposit_note: null,
      questions_to_ask: [
        'Is a system flush included, and if not, what would it cost?',
        'Who registers the boiler with Gas Safe and the manufacturer?',
        'When could you start, and how long will the work take?',
      ],
      line_item_count: 4,
      audit_facts: { vat_conflict: false, warranty_conflict: false, line_items_complete: true },
      audit_findings: [
        { category: 'missing_information', title: 'No start date or validity period', detail: 'The quote does not say how long the price is valid or when work could start.', evidence: 'No dates found on the quote.', source: 'ai' },
      ],
    },
    {
      label: 'B',
      file_name: 'sample-plumbing-photo.jpg',
      is_quote: true,
      trader_name: 'Sample Plumbing & Gas',
      quoted_total: 2150,
      vat_included: null,
      price_check: { verdict: 'looks_low', note: 'Items may be missing.' },
      scope: [
        { item: 'Removal & disposal', status: 'extra_cost', note: '£120 extra' },
        { item: 'Flue & parts', status: 'missing', note: null },
        { item: 'Magnetic filter', status: 'not_mentioned', note: null },
        { item: 'System flush', status: 'included', note: null },
      ],
      warranty: null,
      deposit_percent: 50,
      deposit_note: 'higher than usual',
      questions_to_ask: [
        'Is VAT included in the £2,150 total?',
        'Does the price include the flue and parts?',
        'What warranty comes with the boiler and the installation?',
      ],
      line_item_count: null,
      audit_facts: { vat_conflict: false, warranty_conflict: false, line_items_complete: false },
      audit_findings: [
        { category: 'payment', title: 'High deposit', detail: 'A 50% deposit is higher than usual for this job. Ask whether it can be reduced or staged.', evidence: '“50% deposit on booking”', source: 'ai' },
        { category: 'missing_information', title: 'Warranty not stated', detail: 'The quote does not mention any warranty.', evidence: 'No warranty wording found.', source: 'ai' },
      ],
    },
  ],
}
