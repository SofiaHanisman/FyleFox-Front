import { Navigate, Route, Routes } from 'react-router'

import { GuestOnly, RequireAuth } from './features/auth/components/RouteGuards'
import { LoginPage } from './features/auth/pages/LoginPage'
import { RegisterPage } from './features/auth/pages/RegisterPage'
import { ProjectCreatePage } from './features/homeowner/components/ProjectForms'
import { CompliancePage } from './features/landlord/pages/CompliancePage'
import { TaxPage } from './features/landlord/pages/TaxPage'
import { TradersPage } from './features/landlord/pages/TradersPage'
import { DocumentsPage } from './features/mock/DocumentsPage'
import { MessagesPage } from './features/mock/MessagesPage'
import { QuotesPage } from './features/mock/QuotesPage'
import { SupplierChecksPage } from './features/mock/SupplierChecksPage'
import { HomePage, OverviewPage } from './pages/HomePage'
import { PlansPage } from './pages/PlansPage'
import { PricingPage } from './pages/PricingPage'
import { FreeSummaryPage } from './pages/FreeSummaryPage'
import { RemindersPage } from './pages/RemindersPage'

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
        <Route path="/plans" element={<PlansPage />} />
        <Route path="/compliance" element={<CompliancePage />} />
        <Route path="/tax" element={<TaxPage />} />
        <Route path="/traders" element={<TradersPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/quotes" element={<QuotesPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/supplier-checks" element={<SupplierChecksPage />} />
        <Route path="/reminders" element={<RemindersPage />} />
        <Route path="/properties" element={<Navigate to="/overview#properties" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
