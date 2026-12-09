import { Box, CircularProgress } from '@mui/material'

import { useCurrentUser } from '../features/auth/hooks'
import { ProjectPassGate } from '../features/homeowner/components/ProjectPassGate'
import { HomeownerHomePage } from '../features/homeowner/pages/HomeownerHomePage'
import { LandlordDashboardPage } from '../features/landlord/pages/LandlordDashboardPage'
import { FeatureHubPage } from './FeatureHubPage'
import { LandingPage } from './LandingPage'

/** Public landing page for guests and functionality hub for signed-in users. */
export function HomePage() {
  const { data: user, isPending } = useCurrentUser()
  if (isPending) return <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}><CircularProgress aria-label="Loading" /></Box>
  if (!user) return <LandingPage />
  return <FeatureHubPage />
}

/** The account-specific dashboard is available from the hub. */
export function OverviewPage() {
  const { data: user } = useCurrentUser()
  if (!user) return null
  if (user.account_type !== 'homeowner') return <LandlordDashboardPage />
  return <ProjectPassGate feature="The project dashboard" shell><HomeownerHomePage /></ProjectPassGate>
}
