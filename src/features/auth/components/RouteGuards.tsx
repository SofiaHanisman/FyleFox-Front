import { Navigate, Outlet, useLocation } from 'react-router'
import { Box, CircularProgress } from '@mui/material'

import { useCurrentUser } from '../hooks'

function FullPageSpinner() {
  return (
    <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress aria-label="Loading" />
    </Box>
  )
}

/** Only for signed-in users; everyone else goes to /login and comes back afterwards. */
export function RequireAuth() {
  const { data: user, isPending } = useCurrentUser()
  const location = useLocation()
  if (isPending) return <FullPageSpinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

/** Landlord-only pages: other signed-in accounts (homeowners) go to their own overview. */
export function LandlordOnly() {
  const { data: user, isPending } = useCurrentUser()
  if (isPending) return <FullPageSpinner />
  if (user?.account_type !== 'landlord') return <Navigate to="/overview" replace />
  return <Outlet />
}

/** Login/register: signed-in users skip straight into the app. */
export function GuestOnly() {
  const { data: user, isPending } = useCurrentUser()
  if (isPending) return <FullPageSpinner />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
