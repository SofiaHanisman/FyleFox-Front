import { useNavigate } from 'react-router'
import { Box, Button, Paper, Stack, Typography } from '@mui/material'

import { Logo } from '../features/auth/components/AuthLayout'
import { useCurrentUser, useLogout } from '../features/auth/hooks'
import { HomeownerHomePage } from '../features/homeowner/pages/HomeownerHomePage'
import { tokens } from '../theme'

/** Sends each account type to its own home page. */
export function HomePage() {
  const { data: user } = useCurrentUser()
  return user?.account_type === 'homeowner' ? <HomeownerHomePage /> : <LandlordHomePlaceholder />
}

/** Placeholder until the landlord dashboard is built. */
function LandlordHomePlaceholder() {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const navigate = useNavigate()

  const handleLogout = () =>
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })

  return (
    <Box sx={{ minHeight: '100svh', bgcolor: 'background.default' }}>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: `1px solid ${tokens.border}` }}>
        <Box
          component="nav"
          aria-label="Main"
          sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 4 }, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
        >
          <Logo />
          <Button variant="outlined" onClick={handleLogout} disabled={logoutMutation.isPending}>
            Log out
          </Button>
        </Box>
      </Box>
      <Box component="main" sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 4 }, py: 4 }}>
        <Paper variant="outlined" sx={{ p: 3, borderRadius: '12px' }}>
          <Stack spacing={1}>
            <Typography variant="h1">Welcome{user?.full_name ? `, ${user.full_name}` : ''}</Typography>
            <Typography sx={{ color: tokens.muted }}>
              Signed in as {user?.email} · {user?.account_type === 'landlord' ? 'Landlord' : 'Homeowner'} account
            </Typography>
          </Stack>
        </Paper>
      </Box>
    </Box>
  )
}
