import { Navigate, Route, Routes } from 'react-router'

import { GuestOnly, LandlordOnly, RequireAuth } from './features/auth/components/RouteGuards'
import { LoginPage } from './features/auth/pages/LoginPage'
import { RegisterPage } from './features/auth/pages/RegisterPage'
import { ProjectCreatePage } from './features/homeowner/components/ProjectForms'
<<<<<<< HEAD
import { JobDetailPage, JobsPage } from './features/homeowner/pages/JobsPage'
=======
import { BusinessDashboardPage } from './features/business/pages/BusinessDashboardPage'
import { DocumentReviewPage } from './features/business/pages/DocumentReviewPage'
import { ExceptionsPage } from './features/business/pages/ExceptionsPage'
import { PartnersPage } from './features/business/pages/PartnersPage'
import { SupplierDocumentsPage } from './features/business/pages/SupplierDocumentsPage'
import { WorkspaceSettingsPage } from './features/business/pages/WorkspaceSettingsPage'
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
import { CompliancePage } from './features/landlord/pages/CompliancePage'
import { TaxPage } from './features/landlord/pages/TaxPage'
import { TradersPage } from './features/landlord/pages/TradersPage'
import { DocumentsPage } from './features/mock/DocumentsPage'
import { MessagesPage } from './features/mock/MessagesPage'
import { QuotesPage } from './features/mock/QuotesPage'
import { HomePage, OverviewPage } from './pages/HomePage'
import { PlansPage } from './pages/PlansPage'
import { PricingPage } from './pages/PricingPage'
import { PrivacyPage } from './pages/PrivacyPage'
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
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/free-summary" element={<FreeSummaryPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/projects/new" element={<ProjectCreatePage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/jobs/:projectId" element={<JobDetailPage />} />
        <Route path="/plans" element={<PlansPage />} />
        <Route path="/messages" element={<MessagesPage />} />
        <Route path="/quotes" element={<QuotesPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/supplier-checks" element={<Navigate to="/business/exceptions" replace />} />
        <Route path="/business" element={<BusinessDashboardPage />} />
        <Route path="/business/documents" element={<SupplierDocumentsPage />} />
        <Route path="/business/documents/:id" element={<DocumentReviewPage />} />
        <Route path="/business/exceptions" element={<ExceptionsPage />} />
        <Route path="/business/settings" element={<WorkspaceSettingsPage />} />
        <Route path="/business/partners" element={<PartnersPage />} />
        <Route path="/reminders" element={<RemindersPage />} />
        <Route element={<LandlordOnly />}>
          <Route path="/compliance" element={<CompliancePage />} />
          <Route path="/tax" element={<TaxPage />} />
          <Route path="/traders" element={<TradersPage />} />
          <Route path="/properties" element={<Navigate to="/overview#properties" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
