import { useState } from 'react'
import { Alert, Button, CircularProgress, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { Download } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { QueryError } from '../../landlord/components/LandlordPageFrame'
import { download, type ExceptionStatus } from '../api'
import { BusinessPageFrame } from '../components/BusinessPageFrame'
import { ExceptionCard } from '../components/ExceptionCard'
import { useExceptions } from '../hooks'
import { can } from '../roles'

function ExportButton() {
  const [error, setError] = useState<unknown>(null)
  return (
    <Stack spacing={1}>
      <Button variant="outlined" startIcon={<Download size={18} />} onClick={() => {
        setError(null)
        download('/business/reports/exceptions.csv', 'exceptions.csv').catch(setError)
      }}>
        Export CSV
      </Button>
      {!!error && <Alert severity="warning">{getErrorMessage(error)}</Alert>}
    </Stack>
  )
}

export function ExceptionsPage() {
  const [status, setStatus] = useState<ExceptionStatus | ''>('open')
  const { data, isPending, error } = useExceptions({ status })
  return (
    <BusinessPageFrame
      title="Exceptions"
      subtitle="Each flag explains what didn't match. Record what you decided; the outcome is kept with the document."
      action={<ExportButton />}
    >
      {(workspace) => (
        <Stack spacing={2}>
          <ToggleButtonGroup exclusive size="small" value={status} onChange={(_, value: ExceptionStatus | '' | null) => value !== null && setStatus(value)} sx={{ alignSelf: 'flex-start', flexWrap: 'wrap' }}>
            <ToggleButton value="open">Open</ToggleButton>
            <ToggleButton value="queried">Queried</ToggleButton>
            <ToggleButton value="approved">Approved</ToggleButton>
            <ToggleButton value="resolved">Resolved</ToggleButton>
            <ToggleButton value="">All</ToggleButton>
          </ToggleButtonGroup>
          {isPending && <CircularProgress aria-label="Loading exceptions" />}
          {error && <QueryError error={error} />}
          {data?.length === 0 && <Typography sx={{ color: tokens.muted }}>{status === 'open' ? 'Nothing waiting for review.' : 'None.'}</Typography>}
          {data?.map((exception) => <ExceptionCard key={exception.id} exception={exception} canDecide={can(workspace, 'reviewer')} />)}
          <Typography sx={{ color: tokens.muted, fontSize: 12 }}>
            FylFox flags documents for review. You decide what to approve or pay.
          </Typography>
        </Stack>
      )}
    </BusinessPageFrame>
  )
}
