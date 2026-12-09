import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Button, Stack } from '@mui/material'

import { AppShell } from '../../../components/AppShell'
import { PageHeader } from '../../../components/PageLayout'
import { getErrorMessage, getStatus } from '../../../lib/api'
import { useCurrentUser } from '../../auth/hooks'

/** Signed-in page frame for landlord-only screens. */
export function LandlordPageFrame({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  const { data: user } = useCurrentUser()
  return (
    <AppShell>
      <PageHeader title={title} subtitle={subtitle} actions={action} />
      <Stack spacing={3}>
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
