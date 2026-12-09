import { Navigate } from 'react-router'
import { Box, CircularProgress } from '@mui/material'

import { useCurrentUser } from '../features/auth/hooks'
<<<<<<< HEAD
import { ProjectPassGate } from '../features/homeowner/components/ProjectPassGate'
=======
import { BusinessDashboardPage } from '../features/business/pages/BusinessDashboardPage'
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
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
<<<<<<< HEAD
  if (user.account_type !== 'homeowner') return <LandlordDashboardPage />
  return <ProjectPassGate feature="The project dashboard" shell><HomeownerHomePage /></ProjectPassGate>
=======
  if (user.account_type === 'business') return <BusinessDashboardPage />
  return user.account_type === 'homeowner' ? <HomeownerHomePage /> : <LandlordDashboardPage />
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
}
