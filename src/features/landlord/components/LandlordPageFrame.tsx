import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, Stack, Typography } from '@mui/material'

import { AppShell } from '../../../components/AppShell'
import { getErrorMessage, getStatus } from '../../../lib/api'
import { tokens } from '../../../theme'
import { useCurrentUser } from '../../auth/hooks'

/** Signed-in page frame for landlord-only screens. */
export function LandlordPageFrame({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  const { data: user } = useCurrentUser()
  return (
    <AppShell>
      <Stack spacing={3}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, gap: 2 }}>
          <Box>
            <Typography variant="h1">{title}</Typography>
            {subtitle && <Typography sx={{ color: tokens.muted, mt: 0.5, maxWidth: 680 }}>{subtitle}</Typography>}
          </Box>
          {action}
        </Stack>
        {user?.account_type === 'landlord' ? children : <Alert severity="info">This section is for landlord accounts.</Alert>}
      </Stack>
    </AppShell>
  )
}

/** Explains a 403 from a plan-gated endpoint, or any other load error. */
export function QueryError({ error }: { error: unknown }) {
  if (getStatus(error) === 403) {
    return (
      <Alert severity="warning" action={<Button component={RouterLink} to="/plans" color="inherit" size="small">View plans</Button>}>
        {getErrorMessage(error)}
      </Alert>
    )
  }
  return <Alert severity="error">{getErrorMessage(error, 'Could not load this section.')}</Alert>
}
