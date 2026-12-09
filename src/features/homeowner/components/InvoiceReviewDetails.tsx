import { useState } from 'react'
import { Alert, Box, Button, Collapse, Stack, Tab, Tabs, Typography } from '@mui/material'
import { CircleCheck, ListChecks, TriangleAlert } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'

import { formatDate } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { InvoiceReview, Project } from '../api'
import { useProjectActions } from '../hooks'
import { CheckInvoiceDialog } from './CheckInvoiceDialog'
import { Explanation } from './Explanation'
import { FinalQuoteComparison } from './FinalQuoteComparison'
import { InvoicePriceComparison } from './InvoicePriceComparison'

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatMoney = (pence: number) => money.format(pence / 100)

type TabId = 'quote' | 'issues' | 'price'

/** Shows what the server checked about the amounts the AI read, so users know how far to trust them. */
function ReadCheckNote({ review }: { review: InvoiceReview }) {
  const [open, setOpen] = useState(false)
  const check = review.analysis.read_check
  if (!check || check.status === 'not_checked') {
    return (
      <Typography sx={{ fontSize: 12, color: tokens.muted }}>
        Amounts were read by AI and couldn&apos;t be cross-checked. Compare them with your invoice.
      </Typography>
    )
  }
  const ok = check.status === 'consistent'
  return (
    <Box sx={{ borderRadius: '10px', px: 1.25, py: 1, bgcolor: ok ? '#F0FDF4' : '#FFFBEB', border: `1px solid ${ok ? '#BBF7D0' : '#FDE68A'}` }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        {ok ? <CircleCheck size={16} color="#166534" /> : <TriangleAlert size={16} color="#92400E" />}
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: ok ? '#166534' : '#92400E', flex: 1 }}>
          {ok ? 'Amounts cross-checked: they add up' : 'Check these amounts against your invoice'}
        </Typography>
        <Button size="small" onClick={() => setOpen((value) => !value)} sx={{ minWidth: 0, fontSize: 12, py: 0 }}>
          {open ? 'Hide' : 'Why?'}
        </Button>
      </Stack>
      <Collapse in={open || !ok}>
        <Stack component="ul" sx={{ m: 0, mt: 0.75, pl: 3, fontSize: 12, color: tokens.body }}>
          {check.failed.map((text) => <li key={text}>{text}</li>)}
          {check.passed.map((text) => <li key={text}>{text}</li>)}
        </Stack>
      </Collapse>
    </Box>
  )
}

/** Step where the homeowner confirms or corrects what the AI read before relying on the comparison. */
function CheckStep({ project, review }: { project: Project; review: InvoiceReview }) {
  const [open, setOpen] = useState(false)
  const { correction } = useProjectActions(project.id)
  const { analysis } = review
  const edits = analysis.line_items.filter((line) => line.edited).length
  const confirm = () => correction.mutate({
    invoiceId: review.id,
    data: {
      totalPence: analysis.total_pence, amountDuePence: analysis.amount_due_pence,
      lines: analysis.line_items.map((line) => ({ description: line.description, totalPence: line.total_pence,
        match: line.match ?? 'unclear', matchesRef: line.matches_ref ?? null })),
    },
  })
  return (
    <>
      {open && <CheckInvoiceDialog project={project} review={review} onClose={() => setOpen(false)} />}
      {analysis.user_checked ? (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <CircleCheck size={16} color="#166534" />
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#166534', flex: 1 }}>
            Checked by you{edits ? ` · ${edits} ${edits === 1 ? 'line' : 'lines'} corrected` : ''}
          </Typography>
          <Button size="small" onClick={() => setOpen(true)} sx={{ fontSize: 12, py: 0 }}>Edit</Button>
        </Stack>
      ) : (
        <Box sx={{ border: `1.5px solid ${tokens.orange}`, borderRadius: '10px', p: 1.25 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Check what AI read before relying on this</Typography>
          <Typography sx={{ fontSize: 12, color: tokens.muted, mb: 1 }}>
            Takes a minute: compare the lines and amounts with your invoice and fix anything misread.
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button size="small" variant="contained" startIcon={<ListChecks size={16} />} onClick={() => setOpen(true)}>Check and correct</Button>
            <Button size="small" variant="outlined" disabled={correction.isPending} onClick={confirm}>
              {correction.isPending ? 'Saving...' : 'It all looks right'}
            </Button>
          </Stack>
          {correction.isError && <Alert severity="error" sx={{ mt: 1 }}>{getErrorMessage(correction.error)}</Alert>}
        </Box>
      )}
    </>
  )
}

export function InvoiceReviewDetails({ project, review }: { project: Project; review: InvoiceReview }) {
  const { analysis } = review
  const comparison = analysis.comparison
  const toQuery = comparison?.rows.filter((row) => row.status === 'over' || row.status === 'not_agreed').length ?? 0
  const [tab, setTab] = useState<TabId>(comparison ? 'quote' : 'issues')
  const gbp = analysis.currency === 'GBP'

  return (
    <Stack spacing={1.5}>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        <Box sx={{ bgcolor: '#FEF2F2', borderRadius: '10px', p: 1.5 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#991B1B' }}>Amount to pay</Typography>
          <Typography aria-label="Amount to pay" sx={{ fontSize: 24, fontWeight: 800, color: '#B91C1C', lineHeight: 1.2, overflowWrap: 'anywhere' }}>
            {!gbp ? 'Currency unconfirmed' : analysis.amount_due_pence === null ? 'Not stated' : formatMoney(analysis.amount_due_pence)}
          </Typography>
          {analysis.due_on && <Typography sx={{ fontSize: 12, color: '#991B1B' }}>Due {formatDate(analysis.due_on)}</Typography>}
        </Box>
        <Box sx={{ bgcolor: tokens.cream, borderRadius: '10px', p: 1.5 }}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: tokens.muted }}>Invoice total</Typography>
          <Typography sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.2, overflowWrap: 'anywhere' }}>
            {!gbp || analysis.total_pence === null ? 'Not stated' : formatMoney(analysis.total_pence)}
          </Typography>
          {project.finalQuotePence !== null && (
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>Final quote {formatMoney(project.finalQuotePence)}</Typography>
          )}
        </Box>
      </Box>

      <ReadCheckNote review={review} />
      <CheckStep project={project} review={review} />
      <Typography sx={{ fontSize: 13, color: tokens.body }}>{analysis.summary}</Typography>

      <Box sx={{ borderBottom: `1px solid ${tokens.border}` }}>
        <Tabs value={tab} onChange={(_, value: TabId) => setTab(value)} variant="fullWidth" aria-label="Invoice check sections"
          sx={{ minHeight: 40, '& .MuiTab-root': { minHeight: 40, fontSize: 13, textTransform: 'none', fontWeight: 700, px: 1 } }}>
          <Tab value="quote" label={comparison ? `Vs final quote${toQuery ? ` (${toQuery})` : ''}` : 'Invoice lines'} />
          <Tab value="issues" label={`Issues (${analysis.findings.length})`} />
          <Tab value="price" label="UK price" />
        </Tabs>
      </Box>

      {tab === 'quote' && (comparison
        ? <FinalQuoteComparison comparison={comparison} finalQuotePence={project.finalQuotePence} />
        : (
          <Stack spacing={0.75}>
            {analysis.line_items.length === 0 && <Typography sx={{ fontSize: 13, color: tokens.muted }}>No separately priced lines were found.</Typography>}
            {analysis.line_items.map((line, index) => (
              <Stack key={index} direction="row" spacing={2} sx={{ justifyContent: 'space-between' }}>
                <Typography sx={{ fontSize: 13, overflowWrap: 'anywhere' }}>{line.description}</Typography>
                <Typography sx={{ fontSize: 13, whiteSpace: 'nowrap' }}>{line.total_pence === null || !gbp ? 'Not confirmed' : formatMoney(line.total_pence)}</Typography>
              </Stack>
            ))}
          </Stack>
        ))}

      {tab === 'issues' && (
        <Stack spacing={1}>
          {analysis.findings.length === 0 && <Typography sx={{ fontSize: 13, color: tokens.muted }}>No other issues found.</Typography>}
          {analysis.findings.map((finding, index) => (
            <Alert severity="warning" key={index} sx={{ py: 0.25, '& .MuiAlert-message': { fontSize: 13, width: '100%' } }}>
              <strong>{finding.title}</strong>{' '}
              <Typography component="span" sx={{ fontSize: 11, fontWeight: 600, color: tokens.muted }}>
                {finding.source === 'calculation' ? '· Calculated' : '· AI finding'}
              </Typography>
              <br />{finding.detail}
              <Explanation sections={[
                { label: finding.source === 'calculation' ? 'How it was calculated' : 'What the AI based this on', source: finding.source === 'calculation' ? 'calculated' : 'ai', lines: [finding.evidence] },
              ]} />
            </Alert>
          ))}
        </Stack>
      )}

      {tab === 'price' && <InvoicePriceComparison projectId={project.id} review={review} />}

      <Typography sx={{ fontSize: 11, color: tokens.muted }}>
        AI can misread documents. Check anything flagged against the original before paying. Uploads aren&apos;t kept.
      </Typography>
    </Stack>
  )
}
