import { CircularProgress, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'

import { formatPence } from '../../../lib/format'
import { LandlordPageFrame, QueryError } from '../components/LandlordPageFrame'
import { useScorecards } from '../hooks'

export function TradersPage() {
  const { data, isPending, error } = useScorecards()
  return (
    <LandlordPageFrame title="Traders" subtitle="Scorecards built from your own quotes, agreed changes and invoice checks. Landlord Pro.">
      {isPending && <CircularProgress aria-label="Loading scorecards" />}
      {error && <QueryError error={error} />}
      {data && (
        <Paper variant="outlined" sx={{ borderRadius: '8px', overflowX: 'auto' }}>
          <Table size="small" aria-label="Trader scorecards">
            <TableHead>
              <TableRow>
                <TableCell>Trader</TableCell><TableCell align="right">Jobs</TableCell><TableCell align="right">Accepted quotes</TableCell>
                <TableCell align="right">Paid</TableCell><TableCell align="right">Agreed changes</TableCell><TableCell align="right">Invoices with issues</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.length === 0 && <TableRow><TableCell colSpan={6}><Typography>No traders yet. They appear when you create a job.</Typography></TableCell></TableRow>}
              {data.map((trader) => (
                <TableRow key={trader.id}>
                  <TableCell>{trader.name}{trader.trade ? ` · ${trader.trade}` : ''}</TableCell>
                  <TableCell align="right">{trader.jobs}</TableCell>
                  <TableCell align="right">{formatPence(trader.acceptedPence)}</TableCell>
                  <TableCell align="right">{formatPence(trader.paidPence)}</TableCell>
                  <TableCell align="right">{trader.changesCount} ({formatPence(trader.changesPence)})</TableCell>
                  <TableCell align="right">{trader.invoicesWithIssues} of {trader.invoicesChecked}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </LandlordPageFrame>
  )
}
