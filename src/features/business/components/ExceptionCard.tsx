import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, Chip, Link, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'

import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatPenceExact } from '../../../lib/format'
import { tokens } from '../../../theme'
import { DOC_TYPE_LABELS, type SupplierException } from '../api'
import { useDecide } from '../hooks'

const SEVERITY = { high: 'error', medium: 'warning', low: 'default' } as const
const OUTCOME = { open: 'Open', approved: 'Approved anyway', queried: 'Queried with supplier', resolved: 'Resolved' } as const

export function ExceptionCard({ exception, canDecide, showDocument = true }: { exception: SupplierException; canDecide: boolean; showDocument?: boolean }) {
  const decide = useDecide()
  const [note, setNote] = useState('')
  const [helpful, setHelpful] = useState<boolean | null>(null)
  const open = exception.status === 'open'
  const record = (status: 'approved' | 'queried' | 'resolved') =>
    decide.mutate({ id: exception.id, status, note: note.trim() || null, helpful })

  return (
    <Box sx={{ p: 2, border: `1px solid ${tokens.border}`, borderRadius: '8px', bgcolor: open ? '#FFFFFF' : '#FAFAF9' }}>
      <Stack spacing={1}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.75 }}>
          <Chip size="small" color={SEVERITY[exception.severity]} label={exception.severity === 'high' ? 'High' : exception.severity === 'medium' ? 'Check' : 'Note'} />
          <Typography sx={{ fontWeight: 700 }}>{exception.title}</Typography>
          {!open && <Chip size="small" variant="outlined" label={OUTCOME[exception.status]} />}
          {exception.amountPence !== null && (
            <Typography sx={{ ml: 'auto', fontWeight: 700, fontSize: 14 }}>{formatPenceExact(exception.amountPence)}</Typography>
          )}
        </Stack>
        {showDocument && (
          <Typography sx={{ fontSize: 13, color: tokens.muted }}>
            {exception.supplierName ?? 'Unknown supplier'} ·{' '}
            <Link component={RouterLink} to={`/business/documents/${exception.documentId}`}>
              {DOC_TYPE_LABELS[exception.docType]} {exception.documentReference ?? ''}
            </Link>
            {exception.relatedDocumentId && (
              <> · compared with <Link component={RouterLink} to={`/business/documents/${exception.relatedDocumentId}`}>{exception.relatedReference ?? 'related document'}</Link></>
            )}
          </Typography>
        )}
        <Typography sx={{ fontSize: 14, color: tokens.body }}>{exception.explanation}</Typography>
        {!open && (
          <Typography sx={{ fontSize: 12, color: tokens.muted }}>
            {OUTCOME[exception.status]}{exception.decidedByName ? ` by ${exception.decidedByName}` : ''}{exception.decidedAt ? ` on ${formatDate(exception.decidedAt)}` : ''}
            {exception.outcomeNote ? ` — “${exception.outcomeNote}”` : ''}
            {exception.helpful !== null ? ` · alert marked ${exception.helpful ? 'useful' : 'not useful'}` : ''}
          </Typography>
        )}
        {open && canDecide && (
          <Stack spacing={1.25} sx={{ pt: 0.5 }}>
            {decide.isError && <Alert severity="error">{getErrorMessage(decide.error)}</Alert>}
            <TextField size="small" label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} slotProps={{ htmlInput: { maxLength: 2000 } }} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
              <Typography sx={{ fontSize: 13, color: tokens.muted }}>Was this alert useful?</Typography>
              <ToggleButtonGroup size="small" exclusive value={helpful} onChange={(_, value: boolean | null) => setHelpful(value)}>
                <ToggleButton value={true} sx={{ py: 0.25 }}>Yes</ToggleButton>
                <ToggleButton value={false} sx={{ py: 0.25 }}>No</ToggleButton>
              </ToggleButtonGroup>
              <Box sx={{ flex: 1 }} />
              <Button size="small" variant="outlined" disabled={decide.isPending} onClick={() => record('queried')}>Query supplier</Button>
              <Button size="small" variant="outlined" disabled={decide.isPending} onClick={() => record('resolved')}>Resolved</Button>
              <Button size="small" variant="contained" disabled={decide.isPending} onClick={() => record('approved')}>Approve anyway</Button>
            </Stack>
          </Stack>
        )}
      </Stack>
    </Box>
  )
}
