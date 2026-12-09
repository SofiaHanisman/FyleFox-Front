import { Navigate } from 'react-router'
import { Box, CircularProgress } from '@mui/material'

import { useCurrentUser } from '../features/auth/hooks'
import { ProjectPassGate } from '../features/homeowner/components/ProjectPassGate'
import { BusinessDashboardPage } from '../features/business/pages/BusinessDashboardPage'
import { HomeownerHomePage } from '../features/homeowner/pages/HomeownerHomePage'
import { LandlordDashboardPage } from '../features/landlord/pages/LandlordDashboardPage'
import { LandingPage } from './LandingPage'

/** Public landing page for guests; signed-in users go straight to their dashboard. */
export function HomePage() {
  const { data: user, isPending } = useCurrentUser()
  if (isPending) return <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}><CircularProgress aria-label="Loading" /></Box>
  if (!user) return <LandingPage />
  return <Navigate to="/overview" replace />
}

/** The dashboard for the signed-in user's account type. */
export function OverviewPage() {
  const { data: user } = useCurrentUser()
  if (!user) return null
  if (user.account_type === 'business') return <BusinessDashboardPage />
  if (user.account_type !== 'homeowner') return <LandlordDashboardPage />
  return <ProjectPassGate feature="The project dashboard" shell><HomeownerHomePage /></ProjectPassGate>
}
