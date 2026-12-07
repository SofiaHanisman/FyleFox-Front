import { useState } from 'react'
import { Alert, Box, Button, CircularProgress, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material'
import { Download } from 'lucide-react'

import { formatDate, formatPence } from '../../../lib/format'
import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { downloadExpensesCsv, type TaxCategory } from '../api'
import { LandlordPageFrame, QueryError } from '../components/LandlordPageFrame'
import { useExpenses, useLandlordOverview, useSetJobCategory } from '../hooks'

const CATEGORY_LABELS: Record<TaxCategory, string> = {
  repairs_maintenance: 'Repairs & maintenance', safety_certificates: 'Safety certificates', professional_fees: 'Professional fees', improvement: 'Improvement', other: 'Other',
}

export function TaxPage() {
  const { data: overview } = useLandlordOverview()
  const currentStart = overview ? Number(overview.taxYearStartsOn.slice(0, 4)) : null
  const [year, setYear] = useState<number | null>(null)
  const taxYear = year ?? currentStart
  const { data, isPending, error } = useExpenses(taxYear)
  const setCategory = useSetJobCategory()
  const [exportError, setExportError] = useState('')
  const years = currentStart ? [currentStart, currentStart - 1, currentStart - 2] : []

  const exportCsv = () => {
    setExportError('')
    downloadExpensesCsv(taxYear).catch((failure) => setExportError(getErrorMessage(failure, 'Could not export expenses.')))
  }

  return (
    <LandlordPageFrame
      title="Tax & exports"
      subtitle="Payments recorded against your jobs, with the category you confirm for each. Categories are your own classification, not tax advice."
      action={
        <Stack direction="row" spacing={1.5}>
          <TextField select size="small" label="Tax year" value={taxYear ?? ''} onChange={(event) => setYear(Number(event.target.value))} sx={{ minWidth: 130 }}>
            {years.map((start) => <MenuItem key={start} value={start}>{start}/{String(start + 1).slice(-2)}</MenuItem>)}
          </TextField>
          <Button variant="outlined" startIcon={<Download size={18} />} onClick={exportCsv} disabled={!data}>Export CSV</Button>
        </Stack>
      }
    >
      {isPending && <CircularProgress aria-label="Loading expenses" />}
      {error && <QueryError error={error} />}
      {exportError && <Alert severity="error">{exportError}</Alert>}
      {setCategory.isError && <QueryError error={setCategory.error} />}
      {data && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2 }}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
              <Typography sx={{ color: tokens.muted, fontSize: 12 }}>Total recorded payments</Typography>
              <Typography sx={{ fontSize: 26, fontWeight: 750 }}>{formatPence(data.totalPence)}</Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
              <Typography sx={{ color: tokens.muted, fontSize: 12 }}>Awaiting category confirmation</Typography>
              <Typography sx={{ fontSize: 26, fontWeight: 750 }}>{formatPence(data.unconfirmedPence)}</Typography>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
              <Typography sx={{ color: tokens.muted, fontSize: 12 }}>Confirmed by category</Typography>
              {Object.keys(data.confirmedByCategory).length === 0 && <Typography sx={{ fontSize: 14 }}>None yet</Typography>}
              {Object.entries(data.confirmedByCategory).map(([category, pence]) => (
                <Typography key={category} sx={{ fontSize: 13 }}>{CATEGORY_LABELS[category as TaxCategory]}: {formatPence(pence)}</Typography>
              ))}
            </Paper>
          </Box>
          <Paper variant="outlined" sx={{ borderRadius: '8px', overflowX: 'auto' }}>
            <Table size="small" aria-label="Payments this tax year">
              <TableHead>
                <TableRow><TableCell>Date</TableCell><TableCell>Property</TableCell><TableCell>Job</TableCell><TableCell>Trader</TableCell><TableCell align="right">Amount</TableCell><TableCell>Category</TableCell></TableRow>
              </TableHead>
              <TableBody>
                {data.lines.length === 0 && <TableRow><TableCell colSpan={6}>No payments recorded in {data.taxYear}.</TableCell></TableRow>}
                {data.lines.map((line) => (
                  <TableRow key={line.paymentId}>
                    <TableCell>{formatDate(line.paidOn)}</TableCell>
                    <TableCell>{line.property ?? 'Not set'}</TableCell>
                    <TableCell>{line.jobTitle}</TableCell>
                    <TableCell>{line.traderName ?? '—'}</TableCell>
                    <TableCell align="right">{formatPence(line.amountPence)}</TableCell>
                    <TableCell>
                      <TextField select size="small" value={line.categoryConfirmed ? line.taxCategory ?? '' : ''} disabled={setCategory.isPending}
                        slotProps={{ select: { displayEmpty: true }, htmlInput: { 'aria-label': `Category for ${line.jobTitle}` } }} sx={{ minWidth: 190 }}
                        onChange={(event) => setCategory.mutate({ jobId: line.jobId, taxCategory: event.target.value as TaxCategory, taxYear })}>
                        <MenuItem value="" disabled>Choose category</MenuItem>
                        {Object.entries(CATEGORY_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
                      </TextField>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </>
      )}
    </LandlordPageFrame>
  )
}
