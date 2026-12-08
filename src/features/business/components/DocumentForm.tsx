import { useState, type FormEvent } from 'react'
import { Alert, Box, Button, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { Plus, Trash2 } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { DOC_TYPE_LABELS, type DocType, type DocumentFields } from '../api'

type LineInput = { description: string; quantity: string; unit: string; total: string }

const pounds = (pence: number | null) => (pence === null ? '' : (pence / 100).toFixed(2))
const toPence = (value: string): number | null => {
  const cleaned = value.replace(/[£,\s]/g, '')
  if (!cleaned) return null
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : null
}
const orNull = (value: string) => value.trim() || null

const RELATED_LABEL: Record<DocType, string> = {
  invoice: 'Purchase order number',
  purchase_order: 'Related reference',
  credit_note: 'Invoice number it credits',
  delivery_note: 'Purchase order number',
  supplier_statement: 'Related reference',
}

export function DocumentForm({ initial, confidence, readOnly = false, submitLabel, pending, error, onSubmit, onCancel }: {
  initial: DocumentFields
  confidence?: Record<string, number>
  readOnly?: boolean
  submitLabel: string
  pending: boolean
  error: unknown
  onSubmit: (fields: DocumentFields) => void
  onCancel?: () => void
}) {
  const [docType, setDocType] = useState<DocType>(initial.docType)
  const [values, setValues] = useState({
    supplierName: initial.supplierName ?? '', reference: initial.reference ?? '', relatedReference: initial.relatedReference ?? '',
    issueDate: initial.issueDate ?? '', dueDate: initial.dueDate ?? '', net: pounds(initial.netPence), vat: pounds(initial.vatPence),
    total: pounds(initial.totalPence),
  })
  const [lines, setLines] = useState<LineInput[]>(initial.lines.map((line) => ({
    description: line.description, quantity: line.quantity === null ? '' : String(Number(line.quantity)),
    unit: pounds(line.unitPricePence), total: pounds(line.totalPence),
  })))

  const hint = (field: string) => {
    if (!confidence) return undefined
    const score = confidence[field]
    if (score === undefined) return 'Not read from the document. Enter it by hand.'
    return score < 0.7 ? 'Low confidence. Check against the document.' : undefined
  }
  const field = (name: keyof typeof values, label: string, confidenceKey: string, kind: 'text' | 'date' | 'money' = 'text') => (
    <TextField
      label={label}
      type={kind === 'date' ? 'date' : 'text'}
      value={values[name]}
      disabled={readOnly}
      onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
      helperText={hint(confidenceKey)}
      slotProps={{
        htmlInput: kind === 'money' ? { inputMode: 'decimal' } : { maxLength: 200 },
        inputLabel: kind === 'date' ? { shrink: true } : undefined,
        formHelperText: { sx: { color: '#B45309' } },
      }}
      fullWidth
    />
  )
  const setLine = (index: number, patch: Partial<LineInput>) =>
    setLines((current) => current.map((line, i) => (i === index ? { ...line, ...patch } : line)))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit({
      docType,
      supplierName: orNull(values.supplierName), reference: orNull(values.reference), relatedReference: orNull(values.relatedReference),
      issueDate: values.issueDate || null, dueDate: values.dueDate || null,
      netPence: toPence(values.net), vatPence: toPence(values.vat), totalPence: toPence(values.total),
      lines: lines.filter((line) => line.description.trim()).map((line) => ({
        description: line.description.trim(), quantity: line.quantity.trim() ? Number(line.quantity) : null,
        unitPricePence: toPence(line.unit), totalPence: toPence(line.total),
      })),
    })
  }

  return (
    <Stack component="form" spacing={2} onSubmit={submit}>
      {!!error && <Alert severity="error">{getErrorMessage(error)}</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <TextField select label="Document type" value={docType} disabled={readOnly} onChange={(event) => setDocType(event.target.value as DocType)}>
          {Object.entries(DOC_TYPE_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
        </TextField>
        {field('supplierName', 'Supplier', 'supplier_name')}
        {field('reference', 'Document number', 'reference')}
        {field('relatedReference', RELATED_LABEL[docType], 'related_reference')}
        {field('issueDate', 'Date', 'issue_date', 'date')}
        {field('dueDate', 'Due date', 'due_date', 'date')}
        {field('net', 'Net (£)', 'net_pence', 'money')}
        {field('vat', 'VAT (£)', 'vat_pence', 'money')}
        {field('total', docType === 'credit_note' ? 'Credit total (£)' : 'Total (£)', 'total_pence', 'money')}
      </Box>

      <Stack spacing={1}>
        <Typography sx={{ fontWeight: 700 }}>{docType === 'supplier_statement' ? 'Statement lines (invoice number and amount)' : 'Line items'}</Typography>
        {confidence && confidence.lines === undefined && initial.lines.length === 0 && (
          <Typography sx={{ fontSize: 13, color: '#B45309' }}>No lines were read. Add them to match against purchase orders and deliveries.</Typography>
        )}
        {lines.map((line, index) => (
          <Stack key={index} direction={{ xs: 'column', md: 'row' }} spacing={1} sx={{ alignItems: { md: 'center' }, pb: { xs: 1.5, md: 0 }, borderBottom: { xs: `1px solid ${tokens.border}`, md: 0 } }}>
            <TextField size="small" label="Description" value={line.description} disabled={readOnly} onChange={(event) => setLine(index, { description: event.target.value })} sx={{ flex: 3 }} slotProps={{ htmlInput: { maxLength: 500 } }} />
            <TextField size="small" label="Qty" value={line.quantity} disabled={readOnly} onChange={(event) => setLine(index, { quantity: event.target.value })} sx={{ flex: 1 }} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
            <TextField size="small" label="Unit (£)" value={line.unit} disabled={readOnly} onChange={(event) => setLine(index, { unit: event.target.value })} sx={{ flex: 1 }} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
            <TextField size="small" label="Line total (£)" value={line.total} disabled={readOnly} onChange={(event) => setLine(index, { total: event.target.value })} sx={{ flex: 1 }} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
            {!readOnly && (
              <IconButton aria-label={`Remove line ${index + 1}`} onClick={() => setLines((current) => current.filter((_, i) => i !== index))}>
                <Trash2 size={18} />
              </IconButton>
            )}
          </Stack>
        ))}
        {!readOnly && (
          <Button startIcon={<Plus size={18} />} sx={{ alignSelf: 'flex-start' }} onClick={() => setLines((current) => [...current, { description: '', quantity: '', unit: '', total: '' }])}>
            Add line
          </Button>
        )}
      </Stack>

      {!readOnly && (
        <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
          {onCancel && <Button onClick={onCancel} disabled={pending}>Cancel</Button>}
          <Button type="submit" variant="contained" disabled={pending}>{pending ? 'Saving…' : submitLabel}</Button>
        </Stack>
      )}
    </Stack>
  )
}
