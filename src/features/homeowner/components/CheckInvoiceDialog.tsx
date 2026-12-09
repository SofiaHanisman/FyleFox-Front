import { useState, type FormEvent } from 'react'
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { CircleCheck, Plus, Save, Trash2, TriangleAlert } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { finalQuoteItems, type InvoiceReview, type LineMatch, type Project } from '../api'
import { useProjectActions } from '../hooks'

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatMoney = (pence: number) => money.format(pence / 100)

const toInput = (pence: number | null | undefined) => (pence === null || pence === undefined ? '' : (pence / 100).toFixed(2))

/** '' → null; otherwise pence, or undefined when the text isn't a valid amount. */
function toPence(value: string): number | null | undefined {
  const text = value.trim().replace(/^£/, '').replace(/,/g, '')
  if (!text) return null
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return undefined
  const pence = Math.round(Number(text) * 100)
  return pence <= 2_147_483_647 ? pence : undefined
}

// The match select stores either a final-quote ref (Q1, C2 …) or one of the non-item outcomes.
const OUTCOMES: { value: Exclude<LineMatch, 'item'>; label: string }[] = [
  { value: 'not_in_quote', label: 'Not in my final quote' },
  { value: 'several_items', label: 'Covers several quote items' },
  { value: 'unclear', label: 'Not sure' },
]

function DocumentBadge({ inDocument, edited }: { inDocument: boolean | null | undefined; edited: boolean }) {
  if (inDocument === null || inDocument === undefined) return null
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: inDocument ? '#166534' : '#92400E' }}>
      {inDocument ? <CircleCheck size={13} /> : <TriangleAlert size={13} />}
      <Typography sx={{ fontSize: 11, fontWeight: 600 }}>
        {inDocument ? 'Printed on the invoice' : edited ? 'Not printed on the invoice. Check your edit' : 'Not found on the invoice. Check this amount'}
      </Typography>
    </Stack>
  )
}

interface Draft { description: string; amount: string; target: string; reason: string | null; inDocument: boolean | null | undefined; edited: boolean }

export function CheckInvoiceDialog({ project, review, onClose }: { project: Project; review: InvoiceReview; onClose: () => void }) {
  const { correction } = useProjectActions(project.id)
  const items = finalQuoteItems(project)
  const { analysis } = review
  const [lines, setLines] = useState<Draft[]>(() => analysis.line_items.map((line) => ({
    description: line.description,
    amount: toInput(line.total_pence),
    target: line.match === 'item' && line.matches_ref && items.some((item) => item.ref === line.matches_ref?.toUpperCase())
      ? line.matches_ref.toUpperCase()
      : line.match && line.match !== 'item' ? line.match : 'unclear',
    reason: line.match_reason ?? null,
    inDocument: line.in_document,
    edited: line.edited ?? false,
  })))
  const [total, setTotal] = useState(toInput(analysis.total_pence))
  const [amountDue, setAmountDue] = useState(toInput(analysis.amount_due_pence))
  const [error, setError] = useState('')

  const update = (index: number, change: Partial<Draft>) =>
    setLines((current) => current.map((line, i) => (i === index ? { ...line, ...change } : line)))

  const lineSum = lines.reduce((sum, line) => sum + (toPence(line.amount) ?? 0), 0)
  const totalPence = toPence(total)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const parsed = lines.map((line) => toPence(line.amount))
    const badLine = parsed.findIndex((value) => value === undefined)
    if (badLine >= 0) return setError(`Line ${badLine + 1}: enter an amount like 450 or 450.50, or leave it blank if it isn't shown.`)
    if (lines.some((line) => !line.description.trim())) return setError('Every line needs a description.')
    const due = toPence(amountDue)
    if (totalPence === undefined || due === undefined) return setError('Enter the totals as amounts like 3690.00, or leave them blank.')
    correction.mutate({
      invoiceId: review.id,
      data: {
        totalPence, amountDuePence: due,
        lines: lines.map((line, index) => {
          const isItem = /^[QC]\d+$/.test(line.target)
          return { description: line.description.trim(), totalPence: parsed[index] ?? null,
            match: isItem ? 'item' : (line.target as LineMatch), matchesRef: isItem ? line.target : null }
        }),
      },
    }, { onSuccess: onClose })
  }

  return (
    <Dialog open onClose={correction.isPending ? undefined : onClose} fullWidth maxWidth="md" slotProps={{ paper: { component: 'form', onSubmit: submit } }}>
      <DialogTitle>Check what AI read from {review.fileName}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography sx={{ fontSize: 14, color: tokens.body }}>
            Compare each line with your invoice. Fix any amount that was misread, or change what it&apos;s matched to.
            When you save, the comparison is recalculated from your answers. AI isn&apos;t used again.
          </Typography>
          {analysis.read_check?.document_text === 'checked' ? (
            <Alert severity="info" sx={{ py: 0 }}>We checked each amount against the text printed in your PDF. Amounts we couldn&apos;t find are marked.</Alert>
          ) : (
            <Alert severity="info" sx={{ py: 0 }}>This upload is a photo or scan, so amounts couldn&apos;t be checked against printed text. Check them carefully.</Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {correction.isError && <Alert severity="error">{getErrorMessage(correction.error)}</Alert>}

          {lines.map((line, index) => (
            <Box key={index} sx={{ border: `1px solid ${tokens.border}`, borderRadius: '10px', p: 1.5 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                <TextField label={`Invoice line ${index + 1}`} size="small" fullWidth value={line.description}
                  onChange={(event) => update(index, { description: event.target.value })} slotProps={{ htmlInput: { maxLength: 2000 } }} />
                <TextField label="£" size="small" value={line.amount} sx={{ width: { sm: 130 }, flexShrink: 0 }}
                  error={toPence(line.amount) === undefined}
                  onChange={(event) => update(index, { amount: event.target.value })}
                  slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': `Amount for invoice line ${index + 1}` } }} />
                <TextField label="Matches" select size="small" value={line.target} sx={{ width: { sm: 260 }, flexShrink: 0 }}
                  onChange={(event) => update(index, { target: event.target.value })}>
                  {items.map((item) => (
                    <MenuItem key={item.ref} value={item.ref}>
                      {item.kind === 'quote' ? 'Quote' : 'Change'}: {item.description.slice(0, 50)}{item.description.length > 50 ? '…' : ''}
                    </MenuItem>
                  ))}
                  {OUTCOMES.map((outcome) => <MenuItem key={outcome.value} value={outcome.value}>{outcome.label}</MenuItem>)}
                </TextField>
                <IconButton aria-label={`Remove invoice line ${index + 1}`} sx={{ alignSelf: 'center' }}
                  onClick={() => setLines((current) => current.filter((_, i) => i !== index))}>
                  <Trash2 size={18} />
                </IconButton>
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} sx={{ mt: 0.75 }}>
                <DocumentBadge inDocument={line.inDocument} edited={line.edited} />
                {line.reason && <Typography sx={{ fontSize: 11, color: tokens.muted }}>AI: {line.reason}</Typography>}
              </Stack>
            </Box>
          ))}

          {lines.length === 0 && <Typography sx={{ fontSize: 13, color: tokens.muted }}>No priced lines were read from this invoice.</Typography>}
          <Button startIcon={<Plus size={18} />} disabled={lines.length >= 500} sx={{ alignSelf: 'flex-start' }}
            onClick={() => setLines((current) => [...current, { description: '', amount: '', target: 'unclear', reason: null, inDocument: undefined, edited: true }])}>
            Add a missed line
          </Button>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField label="Invoice total (£)" size="small" value={total} error={totalPence === undefined}
              onChange={(event) => setTotal(event.target.value)} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
            <TextField label="Amount due (£)" size="small" value={amountDue} error={toPence(amountDue) === undefined}
              onChange={(event) => setAmountDue(event.target.value)} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
          </Stack>
          {typeof totalPence === 'number' && lineSum + (analysis.vat_added_pence ?? 0) !== totalPence && (
            <Alert severity="warning" sx={{ py: 0 }}>
              Lines{analysis.vat_added_pence ? ' plus VAT' : ''} add up to {formatMoney(lineSum + (analysis.vat_added_pence ?? 0))}, not the invoice total of {formatMoney(totalPence)}.
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={correction.isPending}>Cancel</Button>
        <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={correction.isPending}>
          {correction.isPending ? 'Recalculating...' : 'Save and recalculate'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
