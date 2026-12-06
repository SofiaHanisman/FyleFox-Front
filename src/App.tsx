import { Navigate, Route, Routes } from 'react-router'

import { GuestOnly, RequireAuth } from './features/auth/components/RouteGuards'
import { LoginPage } from './features/auth/pages/LoginPage'
import { RegisterPage } from './features/auth/pages/RegisterPage'
import { ProjectCreatePage } from './features/homeowner/components/ProjectForms'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { HomePage, OverviewPage } from './pages/HomePage'
import { PricingPage } from './pages/PricingPage'
import { FreeSummaryPage } from './pages/FreeSummaryPage'

function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route path="/" element={<HomePage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/free-summary" element={<FreeSummaryPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/projects/new" element={<ProjectCreatePage />} />
        {['/messages', '/quotes', '/documents', '/reminders', '/plans', '/properties', '/traders', '/compliance', '/tax'].map((path) => (
          <Route key={path} path={path} element={<ComingSoonPage />} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
