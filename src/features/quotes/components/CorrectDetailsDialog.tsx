import { useState, type FormEvent } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { tokens } from '../../../theme'
import type { QuoteCorrection, QuoteSummaryQuote, ScopeCheck } from '../api'

type VatChoice = 'included' | 'not_included' | 'unknown'
type ScopeStatus = ScopeCheck['status']

const SCOPE_CHOICES: { value: ScopeStatus; label: string }[] = [
  { value: 'included', label: 'Included' },
  { value: 'extra_cost', label: 'Extra cost' },
  { value: 'not_mentioned', label: 'Not mentioned' },
  { value: 'missing', label: 'Missing' },
]

const toVatChoice = (value: boolean | null): VatChoice => value === null ? 'unknown' : value ? 'included' : 'not_included'
const fromVatChoice = (value: VatChoice) => value === 'unknown' ? null : value === 'included'
const toText = (value: number | null) => value === null ? '' : String(value)
const parseNumber = (value: string) => value.trim() === '' ? null : Number(value)

interface Props {
  quote: QuoteSummaryQuote
  /** Every scope item shown in the comparison table, so missing rows can be filled in too. */
  scopeItems: string[]
  onClose: () => void
  onSave: (quote: QuoteSummaryQuote, corrections: QuoteCorrection[]) => void
}

/** Lets the user correct details the AI read wrongly or couldn't read. Mount it only while open. */
export function CorrectDetailsDialog({ quote, scopeItems, onClose, onSave }: Props) {
  const [traderName, setTraderName] = useState(quote.trader_name ?? '')
  const [total, setTotal] = useState(toText(quote.quoted_total))
  const [vat, setVat] = useState<VatChoice>(quote.audit_facts?.vat_conflict ? 'unknown' : toVatChoice(quote.vat_included))
  const [deposit, setDeposit] = useState(toText(quote.deposit_percent))
  const [warranty, setWarranty] = useState(quote.warranty ?? '')
  const [scope, setScope] = useState<Record<string, ScopeStatus>>(
    Object.fromEntries(scopeItems.map((item) => [item, quote.scope.find((entry) => entry.item === item)?.status ?? 'not_mentioned'])),
  )
  const [submitted, setSubmitted] = useState(false)

  const totalValue = parseNumber(total)
  const depositValue = parseNumber(deposit)
  const totalError = totalValue !== null && (!Number.isFinite(totalValue) || totalValue < 0)
  const depositError = depositValue !== null && (!Number.isFinite(depositValue) || depositValue < 0 || depositValue > 100)

  const save = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (totalError || depositError) return

    const corrections: QuoteCorrection[] = []
    const update: Partial<QuoteSummaryQuote> = {}
    const name = traderName.trim() || null
    if (name !== quote.trader_name) {
      update.trader_name = name
      corrections.push({ label: quote.label, field: 'trader_name' })
    }
    if (totalValue !== quote.quoted_total) {
      update.quoted_total = totalValue
      corrections.push({ label: quote.label, field: 'quoted_total' })
    }
    const vatValue = fromVatChoice(vat)
    if (vatValue !== quote.vat_included || (quote.audit_facts?.vat_conflict && vatValue !== null)) {
      update.vat_included = vatValue
      corrections.push({ label: quote.label, field: 'vat_included' })
    }
    if (depositValue !== quote.deposit_percent) {
      update.deposit_percent = depositValue
      update.deposit_note = null // the AI's note described the old figure
      corrections.push({ label: quote.label, field: 'deposit_percent' })
    }
    const warrantyValue = warranty.trim() || null
    if (warrantyValue !== quote.warranty) {
      update.warranty = warrantyValue
      corrections.push({ label: quote.label, field: 'warranty' })
    }

    const changedScope = scopeItems.filter((item) => scope[item] !== (quote.scope.find((entry) => entry.item === item)?.status ?? 'not_mentioned'))
    if (changedScope.length > 0) {
      const existing = new Set(quote.scope.map((entry) => entry.item))
      update.scope = [
        ...quote.scope.map((entry) => changedScope.includes(entry.item) ? { ...entry, status: scope[entry.item], note: null } : entry),
        ...changedScope.filter((item) => !existing.has(item)).map((item) => ({ item, status: scope[item], note: null })),
      ]
      changedScope.forEach((item) => corrections.push({ label: quote.label, field: 'scope', item }))
    }

    // A value the user confirmed replaces the AI's "conflicting statements" flag.
    if (update.vat_included !== undefined || update.warranty !== undefined) {
      update.audit_facts = {
        ...quote.audit_facts,
        vat_conflict: update.vat_included !== undefined ? false : quote.audit_facts?.vat_conflict ?? false,
        warranty_conflict: update.warranty !== undefined ? false : quote.audit_facts?.warranty_conflict ?? false,
      }
    }

    if (corrections.length === 0) {
      onClose()
      return
    }
    onSave({ ...quote, ...update }, corrections)
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" slotProps={{ paper: { component: 'form', onSubmit: save } }}>
      <DialogTitle sx={{ pb: 0.5 }}>Correct Quote {quote.label}</DialogTitle>
      <DialogContent>
        <Typography sx={{ color: tokens.body, fontSize: 14, mb: 2 }}>
          Check these against <strong>{quote.file_name}</strong> and fix anything we read wrongly. Leave a field empty if the quote doesn't show it.
        </Typography>
        <Stack spacing={2}>
          <TextField label="Trader name" value={traderName} onChange={(event) => setTraderName(event.target.value)} autoFocus />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Quoted total"
              value={total}
              onChange={(event) => setTotal(event.target.value)}
              type="number"
              error={submitted && totalError}
              helperText={submitted && totalError ? 'Enter an amount of £0 or more.' : 'The final total on the quote.'}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">£</InputAdornment> }, htmlInput: { min: 0, step: '0.01', inputMode: 'decimal' } }}
              sx={{ flex: 1 }}
            />
            <TextField select label="VAT" value={vat} onChange={(event) => setVat(event.target.value as VatChoice)} sx={{ flex: 1 }} helperText="Is VAT included in that total?">
              <MenuItem value="included">Included</MenuItem>
              <MenuItem value="not_included">Not included</MenuItem>
              <MenuItem value="unknown">Not stated</MenuItem>
            </TextField>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Deposit"
              value={deposit}
              onChange={(event) => setDeposit(event.target.value)}
              type="number"
              error={submitted && depositError}
              helperText={submitted && depositError ? 'Enter a percentage from 0 to 100.' : 'Upfront payment, as a % of the total.'}
              slotProps={{ input: { endAdornment: <InputAdornment position="end">%</InputAdornment> }, htmlInput: { min: 0, max: 100, step: '0.1', inputMode: 'decimal' } }}
              sx={{ flex: 1 }}
            />
            <TextField label="Warranty" value={warranty} onChange={(event) => setWarranty(event.target.value)} placeholder="e.g. 10 years" sx={{ flex: 1 }} />
          </Stack>
          {scopeItems.length > 0 && (
            <Stack spacing={1.5}>
              <Typography component="h3" sx={{ fontSize: 15, fontWeight: 750 }}>What the quote covers</Typography>
              {scopeItems.map((item) => (
                <TextField key={item} select size="small" label={item} value={scope[item]} onChange={(event) => setScope((current) => ({ ...current, [item]: event.target.value as ScopeStatus }))}>
                  {SCOPE_CHOICES.map((choice) => <MenuItem key={choice.value} value={choice.value}>{choice.label}</MenuItem>)}
                </TextField>
              ))}
            </Stack>
          )}
          <Alert severity="info" sx={{ py: 0 }}>
            The table updates straight away. Use “Re-check with my corrections” afterwards to update the notes, issues and questions.
          </Alert>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button type="submit" variant="contained">Save corrections</Button>
      </DialogActions>
    </Dialog>
  )
}
