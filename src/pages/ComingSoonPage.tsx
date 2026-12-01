import { Link as RouterLink } from 'react-router'
import { Button, Paper, Stack, Typography } from '@mui/material'

import { AppShell } from '../components/AppShell'
import { FoxLogo } from '../components/FoxLogo'
import { tokens } from '../theme'

/** Stand-in for sections of the app that aren't built yet. */
export function ComingSoonPage() {
  return (
    <AppShell>
      <Paper variant="outlined" sx={{ p: { xs: 3, sm: 6 }, borderRadius: '14px', textAlign: 'center' }}>
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <FoxLogo size={56} />
          <Typography variant="h1">Coming soon</Typography>
          <Typography sx={{ color: tokens.muted, maxWidth: 420 }}>
            We’re still building this part of the app. Your overview has everything you need for now.
          </Typography>
          <Button component={RouterLink} to="/overview" variant="contained">
            Back to overview
          </Button>
        </Stack>
      </Paper>
    </AppShell>
  )
}
