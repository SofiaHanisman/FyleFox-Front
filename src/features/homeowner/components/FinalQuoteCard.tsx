import { useRef, useState, type FormEvent } from 'react'
import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Typography } from '@mui/material'
import { FileUp, ListPlus, Pencil, Plus, Save, Trash2 } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatSignedPence } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { Project, QuoteLineInput } from '../api'
import { useProjectActions } from '../hooks'
import { SectionCard } from './SectionCard'

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatMoney = (pence: number) => money.format(pence / 100)
const MAX_LINES = 100

interface DraftLine { key: number; description: string; amount: string }

/** Parses "1234.5" into pence, or null if it isn't a non-negative amount with at most two decimals. */
function toPence(value: string): number | null {
  const text = value.trim()
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null
  const pence = Math.round(Number(text) * 100)
  return Number.isSafeInteger(pence) && pence <= 2_147_483_647 ? pence : null
}

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', py: 1, borderBottom: `1px solid ${tokens.orangeSoft}` }}>
      <Typography sx={{ fontSize: 14, fontWeight: strong ? 700 : 400, color: muted ? tokens.muted : tokens.ink, overflowWrap: 'anywhere' }}>{label}</Typography>
      <Typography sx={{ fontSize: 14, fontWeight: strong ? 700 : 500, whiteSpace: 'nowrap' }}>{value}</Typography>
    </Stack>
  )
}

export function FinalQuoteCard({ project }: { project: Project }) {
  const [editing, setEditing] = useState(false)
  const itemised = project.quoteLines.length > 1
  const changesTotal = project.changes.reduce((sum, change) => sum + change.amountPence, 0)

  return (
    <SectionCard
      eyebrow="What you agreed to pay"
      title="Final quote"
      action={
        <Button variant="outlined" size="small" startIcon={itemised ? <Pencil size={16} /> : <ListPlus size={16} />}
          onClick={() => setEditing(true)} sx={{ minHeight: 44, py: 1, whiteSpace: 'nowrap' }}>
          {itemised ? 'Edit items' : 'Itemise quote'}
        </Button>
      }
    >
      {!itemised && (
        <Alert severity="info">
          Add the line items from your trader&apos;s quote so we can check the final invoice line by line.
        </Alert>
      )}
      <Box>
        {project.quoteLines.map((line) => (
          <Row key={line.id} label={line.description} value={line.totalPence === null ? 'Not set' : formatMoney(line.totalPence)} />
        ))}
        {project.acceptedQuotePence !== null && (
          <Row label="Accepted quote" value={formatMoney(project.acceptedQuotePence)} strong />
        )}
        {project.changes.map((change) => (
          <Row key={change.id} label={`Agreed change: ${change.description}`} value={formatSignedPence(change.amountPence)} muted />
        ))}
      </Box>
      <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'baseline', bgcolor: tokens.cream, borderRadius: '10px', px: 1.5, py: 1.25 }}>
        <Stack>
          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final quote total</Typography>
          <Typography sx={{ fontSize: 12, color: tokens.muted }}>
            Accepted quote{project.changes.length ? ` ${formatSignedPence(changesTotal)} in agreed changes` : ''}
          </Typography>
        </Stack>
        <Typography sx={{ fontSize: 22, fontWeight: 800, color: tokens.orangeDark, whiteSpace: 'nowrap' }}>
          {project.finalQuotePence === null ? 'Not set' : formatMoney(project.finalQuotePence)}
        </Typography>
      </Stack>
      {editing && <FinalQuoteDialog project={project} onClose={() => setEditing(false)} />}
    </SectionCard>
  )
}

function FinalQuoteDialog({ project, onClose }: { project: Project; onClose: () => void }) {
  const { finalQuote, extractQuote } = useProjectActions(project.id)
  const fileRef = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState('')
  const [readFrom, setReadFrom] = useState<{ fileName: string; totalPence: number | null; note: string | null } | null>(null)
  const [nextKey, setNextKey] = useState(project.quoteLines.length + 1)
  const [lines, setLines] = useState<DraftLine[]>(() => project.quoteLines.length
    ? project.quoteLines.map((line, index) => ({ key: index, description: line.description, amount: line.totalPence === null ? '' : (line.totalPence / 100).toFixed(2) }))
    : [{ key: 0, description: '', amount: '' }])
  const [validationError, setValidationError] = useState('')

  const parsed = lines.map((line) => toPence(line.amount))
  const total = parsed.reduce<number>((sum, pence) => sum + (pence ?? 0), 0)
  const previous = project.acceptedQuotePence

  const update = (key: number, field: 'description' | 'amount', value: string) =>
    setLines((current) => current.map((line) => (line.key === key ? { ...line, [field]: value } : line)))
  const addLine = () => {
    setLines((current) => [...current, { key: nextKey, description: '', amount: '' }])
    setNextKey((key) => key + 1)
  }

  const readQuote = (file: File | undefined) => {
    if (!file || extractQuote.isPending) return
    extractQuote.reset()
    setFileError('')
    if (!/\.(pdf|jpe?g|png|webp|gif|eml)$/i.test(file.name)) return setFileError('Choose a PDF, JPEG, PNG, WebP, GIF or .eml file.')
    if (!file.size || file.size > 14 * 1024 * 1024) return setFileError('Choose a non-empty quote of 14 MB or smaller.')
    if (/\.(jpe?g|png|webp|gif)$/i.test(file.name) && file.size > 5 * 1024 * 1024) return setFileError('Photos must be 5 MB or smaller.')
    extractQuote.mutate(file, {
      onSuccess: (extracted) => {
        setLines(extracted.lines.map((line, index) => ({
          key: nextKey + index, description: line.description,
          amount: line.totalPence === null ? '' : (line.totalPence / 100).toFixed(2),
        })))
        setNextKey((key) => key + extracted.lines.length)
        setValidationError('')
        setReadFrom({ fileName: file.name, totalPence: extracted.totalPence, note: extracted.note })
      },
    })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setValidationError('')
    const payload: QuoteLineInput[] = []
    for (const [index, line] of lines.entries()) {
      const pence = parsed[index]
      if (!line.description.trim()) return setValidationError(`Describe item ${index + 1}.`)
      if (pence === null) return setValidationError(`Enter an amount for “${line.description.trim()}” in pounds, e.g. 450 or 450.50.`)
      payload.push({ description: line.description.trim(), totalPence: pence })
    }
    finalQuote.mutate(payload, { onSuccess: onClose })
  }

  return (
    <Dialog open onClose={finalQuote.isPending ? undefined : onClose} fullWidth maxWidth="sm"
      slotProps={{ paper: { component: 'form', onSubmit: submit } }}>
      <DialogTitle>Final quote line items</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography sx={{ fontSize: 14, color: tokens.body }}>
            Upload the quote you accepted and we&apos;ll read the items for you, or type them in. Agreed changes are added on top automatically, so don&apos;t include them here.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' }, border: `2px dashed ${tokens.orangeBright}`, bgcolor: tokens.cream, borderRadius: '12px', p: 1.5 }}>
            <Button variant="contained" startIcon={extractQuote.isPending ? <CircularProgress size={18} color="inherit" /> : <FileUp size={18} />}
              disabled={extractQuote.isPending || finalQuote.isPending} onClick={() => fileRef.current?.click()} sx={{ whiteSpace: 'nowrap' }}>
              {extractQuote.isPending ? 'Reading quote...' : 'Upload quote'}
            </Button>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>PDF, photo or email · replaces the items below for you to check</Typography>
            <input ref={fileRef} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.eml"
              onChange={(event) => { readQuote(event.target.files?.[0]); event.target.value = '' }} />
          </Stack>
          {fileError && <Alert severity="error">{fileError}</Alert>}
          {extractQuote.isError && <Alert severity="error">{getErrorMessage(extractQuote.error, 'We couldn’t read this quote. Add the items by hand instead.')}</Alert>}
          {readFrom && (
            <Alert severity={readFrom.totalPence !== null && readFrom.totalPence !== total ? 'warning' : 'success'}>
              Read {lines.length} {lines.length === 1 ? 'item' : 'items'} from {readFrom.fileName}. Check each one against the quote before saving.
              {readFrom.totalPence !== null && readFrom.totalPence !== total && <> The quote&apos;s total is {formatMoney(readFrom.totalPence)}, but these items add up to {formatMoney(total)}.</>}
              {readFrom.note && <Typography sx={{ fontSize: 12, mt: 0.5 }}>Note: {readFrom.note}</Typography>}
            </Alert>
          )}
          {validationError && <Alert severity="error">{validationError}</Alert>}
          {finalQuote.isError && <Alert severity="error">{getErrorMessage(finalQuote.error)}</Alert>}
          {lines.map((line, index) => (
            <Stack key={line.key} direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
              <TextField label={`Item ${index + 1}`} value={line.description} required fullWidth size="small" multiline maxRows={4}
                onChange={(event) => update(line.key, 'description', event.target.value)}
                slotProps={{ htmlInput: { maxLength: 2000 } }} />
              <TextField label="£" value={line.amount} required size="small" sx={{ width: 130, flexShrink: 0 }}
                error={line.amount !== '' && parsed[index] === null}
                onChange={(event) => update(line.key, 'amount', event.target.value)}
                slotProps={{ htmlInput: { inputMode: 'decimal', 'aria-label': `Amount for item ${index + 1}` } }} />
              <IconButton aria-label={`Remove item ${index + 1}`} disabled={lines.length === 1}
                onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))} sx={{ mt: 0.25 }}>
                <Trash2 size={18} />
              </IconButton>
            </Stack>
          ))}
          <Button startIcon={<Plus size={18} />} onClick={addLine} disabled={lines.length >= MAX_LINES} sx={{ alignSelf: 'flex-start' }}>
            Add item
          </Button>
          <Stack direction="row" sx={{ justifyContent: 'space-between', borderTop: `1px solid ${tokens.border}`, pt: 1.5 }}>
            <Typography sx={{ fontWeight: 700 }}>Accepted quote total</Typography>
            <Typography sx={{ fontWeight: 700 }}>{formatMoney(total)}</Typography>
          </Stack>
          {previous !== null && total !== previous && (
            <Alert severity="warning">
              These items add up to {formatMoney(total)}, but the saved accepted quote is {formatMoney(previous)}.
              Saving will change the accepted quote to {formatMoney(total)}. Check this matches the quote you accepted.
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={finalQuote.isPending}>Cancel</Button>
        <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={finalQuote.isPending}>
          {finalQuote.isPending ? 'Saving...' : 'Save final quote'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
