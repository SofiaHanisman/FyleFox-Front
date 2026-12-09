import { useState } from 'react'
import { Alert, Box, Button, Chip, Collapse, Stack, Typography } from '@mui/material'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { tokens } from '../../../theme'
import type { ComparisonRow, FinalQuoteComparison as Comparison } from '../api'
import { Explanation } from './Explanation'

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatMoney = (pence: number) => money.format(pence / 100)

const TONES = {
  good: { color: '#166534', bg: '#DCFCE7' },
  bad: { color: '#991B1B', bg: '#FEE2E2' },
  warn: { color: '#92400E', bg: '#FEF3C7' },
  neutral: { color: tokens.muted, bg: '#F5F5F4' },
} as const

function rowResult(row: ComparisonRow): { label: string; tone: keyof typeof TONES } {
  const credit = row.kind === 'change' && (row.agreed_pence ?? 0) < 0
  const expected = row.agreed_pence === null ? null : Math.abs(row.agreed_pence)
  const gap = expected !== null && row.invoiced_pence !== null ? Math.abs(row.invoiced_pence - expected) : null
  switch (row.status) {
    case 'matches': return { label: credit ? 'Credit applied' : 'Matches', tone: 'good' }
    case 'over': return { label: gap === null ? 'Charged more' : `${formatMoney(gap)} more`, tone: 'bad' }
    case 'under': return { label: gap === null ? 'Charged less' : `${formatMoney(gap)} less`, tone: 'warn' }
    case 'not_invoiced': return { label: credit ? 'Credit missing' : 'Not on invoice', tone: credit ? 'bad' : 'warn' }
    case 'not_agreed': return { label: 'Not in final quote', tone: 'bad' }
    default: return { label: row.kind === 'invoice' ? 'Covers several items' : 'Check manually', tone: 'neutral' }
  }
}

const KIND_LABEL = { quote: 'Quote item', change: 'Agreed change', invoice: 'Invoice only' } as const

function ComparisonItem({ row, last }: { row: ComparisonRow; last: boolean }) {
  const result = rowResult(row)
  return (
    <Box component="li" sx={{ py: 1, borderBottom: last ? 0 : `1px solid ${tokens.orangeSoft}` }}>
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600, overflowWrap: 'anywhere', minWidth: 0 }}>{row.description}</Typography>
        <Chip size="small" label={result.label} sx={{ flexShrink: 0, fontWeight: 700, color: TONES[result.tone].color, bgcolor: TONES[result.tone].bg }} />
      </Stack>
      <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 0.25 }}>
        {KIND_LABEL[row.kind]}
        {row.kind !== 'invoice' && <> · quote {row.agreed_pence === null ? 'not set' : row.agreed_pence < 0 ? `−${formatMoney(-row.agreed_pence)}` : formatMoney(row.agreed_pence)}</>}
        {' · '}invoice {row.invoiced_pence === null ? (row.invoice_lines.length ? 'amount not read' : 'not charged') : formatMoney(row.invoiced_pence)}
        {row.kind !== 'invoice' && row.invoice_lines.length > 0 && <> · as “{row.invoice_lines.join('; ')}”</>}
        {row.edited && <> · <strong>edited by you</strong></>}
      </Typography>
      <Explanation sections={[
        ...(row.reasons?.length ? [{ label: row.edited ? 'How it was matched' : 'Why the AI matched it this way', source: row.edited ? 'you' as const : 'ai' as const, lines: row.reasons }] : []),
        ...(row.calculation ? [{ label: 'Calculation', source: 'calculated' as const, lines: [row.calculation] }] : []),
        ...(row.in_document !== undefined && (row.invoice_lines.length > 0) ? [{
          label: 'Checked against the document', source: 'calculated' as const,
          lines: [row.in_document === null ? 'Couldn’t be checked: the upload is a photo or scan.'
            : row.in_document ? 'This amount is printed in the invoice’s own text.' : 'This amount wasn’t found in the invoice text. It may have been misread.'],
        }] : []),
      ]} />
    </Box>
  )
}

export function FinalQuoteComparison({ comparison, finalQuotePence }: { comparison: Comparison; finalQuotePence: number | null }) {
  const [showMatches, setShowMatches] = useState(false)
  const flagged = comparison.rows.filter((row) => row.status !== 'matches')
  const matching = comparison.rows.filter((row) => row.status === 'matches')
  const difference = comparison.difference_pence
  const changedSince = finalQuotePence !== null && comparison.final_quote_pence !== null && finalQuotePence !== comparison.final_quote_pence

  return (
    <Stack spacing={1.25} aria-label="Invoice compared with final quote">
      {difference !== null && (
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: difference > 0 ? TONES.bad.color : difference < 0 ? TONES.warn.color : TONES.good.color }}>
          {difference === 0 ? 'Invoice total matches your final quote' : `Invoice total is ${formatMoney(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'} than your final quote`}
          {flagged.length > 0 && difference === 0 && <Typography component="span" sx={{ fontSize: 12, fontWeight: 400, color: tokens.muted }}>, but some lines differ</Typography>}
        </Typography>
      )}
      {changedSince && <Alert severity="info" sx={{ py: 0 }}>Your final quote changed after this check. Upload the invoice again to re-compare.</Alert>}
      {!comparison.itemised && <Alert severity="info" sx={{ py: 0 }}>Itemise your final quote to compare line by line.</Alert>}

      {flagged.length > 0 ? (
        <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {flagged.map((row, index) => <ComparisonItem key={`${row.ref ?? 'invoice'}-${index}`} row={row} last={index === flagged.length - 1} />)}
        </Stack>
      ) : (
        <Typography sx={{ fontSize: 13, color: TONES.good.color }}>Every line matches your final quote.</Typography>
      )}

      {matching.length > 0 && (
        <Box>
          <Button size="small" onClick={() => setShowMatches((value) => !value)} startIcon={showMatches ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            sx={{ px: 0.5, fontSize: 12 }}>
            {showMatches ? 'Hide' : 'Show'} {matching.length} matching {matching.length === 1 ? 'item' : 'items'}
          </Button>
          <Collapse in={showMatches}>
            <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {matching.map((row, index) => <ComparisonItem key={`${row.ref}-${index}`} row={row} last={index === matching.length - 1} />)}
            </Stack>
          </Collapse>
        </Box>
      )}
      <Typography sx={{ fontSize: 11, color: tokens.muted }}>
        AI matched each invoice line to your final quote. The amounts and differences are calculated from what it read.
      </Typography>
    </Stack>
  )
}
