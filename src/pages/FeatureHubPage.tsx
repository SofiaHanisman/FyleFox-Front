import { Link as RouterLink, useNavigate } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import {
  ArrowRight,
  BellRing,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CreditCard,
  Files,
  House,
  LayoutDashboard,
  MessageCircle,
  Plus,
  ReceiptText,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

import { FoxLogo } from '../components/FoxLogo'
import { Logo } from '../features/auth/components/AuthLayout'
import { useCurrentUser, useLogout } from '../features/auth/hooks'
import { tokens } from '../theme'

interface Feature {
  title: string
  description: string
  to: string
  icon: LucideIcon
  primary?: boolean
  landlordOnly?: boolean
}

const propertyFeatures: Feature[] = [
  { title: 'Overview', description: 'Your jobs, activity and next steps', to: '/overview', primary: true, icon: LayoutDashboard },
  { title: 'Properties', description: 'Homes and rental portfolio', to: '/properties', icon: House, landlordOnly: true },
  { title: 'Jobs & invoices', description: 'Current and past jobs, payments and invoice checks', to: '/jobs', icon: BriefcaseBusiness },
  { title: 'Quotes & comparison', description: 'Review and compare trader quotes', to: '/quotes', icon: ChartNoAxesCombined },
  { title: 'Messages', description: 'Conversations with traders', to: '/messages', icon: MessageCircle },
  { title: 'Documents', description: 'Quotes, invoices and receipts', to: '/documents', icon: Files },
  { title: 'Reminders', description: 'Upcoming tasks and due dates', to: '/reminders', icon: BellRing },
  { title: 'Traders', description: 'Your contractors and trade history', to: '/traders', icon: Wrench, landlordOnly: true },
  { title: 'Compliance hub', description: 'Certificates and repair deadlines', to: '/compliance', icon: ShieldCheck, landlordOnly: true },
  { title: 'Tax & exports', description: 'Repair costs and records', to: '/tax', icon: ReceiptText, landlordOnly: true },
  { title: 'Plans & billing', description: 'Compare plans and pricing', to: '/plans', icon: CreditCard },
  { title: 'Start a project', description: 'Set up a new job', to: '/projects/new', icon: Plus },
]

const businessFeatures: Feature[] = [
  { title: 'Overview', description: 'Documents processed, reviews and exceptions', to: '/overview', primary: true, icon: LayoutDashboard },
  { title: 'Supplier documents', description: 'Upload, search and review', to: '/business/documents', icon: Files },
  { title: 'Exceptions', description: 'Duplicates, gaps and mismatches to decide', to: '/business/exceptions', icon: TriangleAlert },
  { title: 'Workspace settings', description: 'Checks, team, integrations and data', to: '/business/settings', icon: Settings },
  { title: 'Accountant partners', description: 'Referral codes and client workspaces', to: '/business/partners', icon: Users },
  { title: 'Plans & billing', description: 'Plans, trial and usage', to: '/plans', icon: CreditCard },
]

export function FeatureHubPage() {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const navigate = useNavigate()
  const features = user?.account_type === 'business' ? businessFeatures : propertyFeatures

  const handleLogout = () =>
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })

  return (
    <Box sx={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', bgcolor: '#FBF8F2' }}>
      <Box component="header" sx={{ bgcolor: '#FFFFFF', borderBottom: `1px solid ${tokens.border}` }}>
        <Box
          sx={{
            maxWidth: 1200,
            minHeight: 72,
            mx: 'auto',
            px: { xs: 2, sm: 3 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Logo />
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Typography sx={{ display: { xs: 'none', sm: 'block' }, color: tokens.muted, fontSize: 13 }} noWrap>
              {user?.full_name ?? user?.email}
            </Typography>
            <Button variant="outlined" onClick={handleLogout} disabled={logoutMutation.isPending}>
              Log out
            </Button>
          </Stack>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'grid',
          alignContent: 'center',
          px: { xs: 2, sm: 3 },
          py: { xs: 5, md: 8 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 980, mx: 'auto' }}>
          <Stack spacing={1} sx={{ mb: 4, textAlign: 'center' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
              <FoxLogo size={76} />
            </Box>
            <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {user?.account_type === 'business' ? 'Business workspace' : user?.account_type === 'landlord' ? 'Landlord workspace' : 'Homeowner workspace'}
            </Typography>
            <Typography component="h1" sx={{ fontSize: { xs: 30, sm: 38 }, lineHeight: 1.15, fontWeight: 750, transform: 'rotate(-1deg)' }}>
              What would you like to work on?
            </Typography>
          </Stack>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 1.5 }}>
            {features.filter((feature) => !feature.landlordOnly || user?.account_type === 'landlord').map((feature) => (
              <Button
                key={feature.title}
                component={RouterLink}
                to={feature.to}
                variant={feature.primary ? 'contained' : 'outlined'}
                sx={{
                  minHeight: 96,
                  px: 2,
                  py: 1.75,
                  borderRadius: '8px',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  textAlign: 'left',
                  borderColor: feature.primary ? tokens.orange : '#E5D8C6',
                  bgcolor: feature.primary ? tokens.orange : '#FFFFFF',
                  color: feature.primary ? '#FFFFFF' : tokens.ink,
                  '&:hover': {
                    borderColor: feature.primary ? tokens.orangeDark : tokens.orange,
                    bgcolor: feature.primary ? tokens.orangeDark : '#FFFDF9',
                  },
                }}
              >
                <Stack direction="row" spacing={1.5} sx={{ width: '100%', alignItems: 'center', minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      flexShrink: 0,
                      display: 'grid',
                      placeItems: 'center',
                      borderRadius: '8px',
                      bgcolor: feature.primary ? 'rgba(255,255,255,0.16)' : '#FFF0E3',
                      color: feature.primary ? '#FFFFFF' : tokens.orangeDark,
                    }}
                  >
                    <feature.icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </Box>
                  <Stack spacing={0.4} sx={{ alignItems: 'flex-start', minWidth: 0, flex: 1 }}>
                    <Typography component="span" sx={{ fontSize: 16, lineHeight: 1.25, fontWeight: 700, color: 'inherit' }}>
                      {feature.title}
                    </Typography>
                    <Typography component="span" sx={{ fontSize: 12, lineHeight: 1.4, fontWeight: 400, color: feature.primary ? '#FFF1E7' : tokens.muted }}>
                      {feature.description}
                    </Typography>
                  </Stack>
                  <ArrowRight size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                </Stack>
              </Button>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}