import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router'
import {
  Avatar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  BellRing,
  Building2,
  ChartNoAxesCombined,
  CreditCard,
  FileText,
  Files,
  LayoutDashboard,
  LogOut,
  type LucideIcon,
  Menu,
  MessageCircle,
  Plus,
  ReceiptText,
  Settings,
  ShieldCheck,
  TriangleAlert,
  Users,
  Wrench,
} from 'lucide-react'

import type { AccountType } from '../features/auth/api'
import { Logo } from '../features/auth/components/AuthLayout'
import { useCurrentUser, useLogout } from '../features/auth/hooks'
import { useWorkspaces } from '../features/business/hooks'
import { usePlan } from '../features/plans/hooks'
import { tokens } from '../theme'

const DRAWER_WIDTH = 256
const MOBILE_BAR_HEIGHT = 64

<<<<<<< HEAD
const NAV = [
  { to: '/overview', label: 'Overview', end: true },
  { to: '/jobs', label: 'Jobs & invoices' },
  { to: '/messages', label: 'Messages', badge: 'messages' as const },
  { to: '/quotes', label: 'Quotes & comparison' },
  { to: '/documents', label: 'Documents' },
  { to: '/reminders', label: 'Reminders' },
  { to: '/compliance', label: 'Compliance hub', landlordOnly: true },
  { to: '/traders', label: 'Traders', landlordOnly: true },
  { to: '/tax', label: 'Tax & exports', landlordOnly: true },
  { to: '/plans', label: 'Plans & billing' },
]
=======
type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }
type NavGroup = { title?: string; items: NavItem[] }
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5

const OVERVIEW: NavGroup = { items: [{ to: '/overview', label: 'Dashboard', icon: LayoutDashboard, end: true }] }
const PROPERTY_WORK: NavGroup = {
  title: 'Jobs',
  items: [
    { to: '/quotes', label: 'Quotes & comparison', icon: ChartNoAxesCombined },
    { to: '/documents', label: 'Documents', icon: Files },
    { to: '/messages', label: 'Messages', icon: MessageCircle },
    { to: '/reminders', label: 'Reminders', icon: BellRing },
  ],
}
const ACCOUNT: NavGroup = { title: 'Account', items: [{ to: '/plans', label: 'Plans & billing', icon: CreditCard }] }

const NAV: Record<AccountType, NavGroup[]> = {
  homeowner: [OVERVIEW, PROPERTY_WORK, ACCOUNT],
  landlord: [
    OVERVIEW,
    {
      title: 'Portfolio',
      items: [
        { to: '/compliance', label: 'Compliance hub', icon: ShieldCheck },
        { to: '/traders', label: 'Traders', icon: Wrench },
        { to: '/tax', label: 'Tax & exports', icon: ReceiptText },
      ],
    },
    PROPERTY_WORK,
    ACCOUNT,
  ],
  business: [
    OVERVIEW,
    {
      title: 'Documents',
      items: [
        { to: '/business/documents', label: 'Supplier documents', icon: FileText },
        { to: '/business/exceptions', label: 'Exceptions', icon: TriangleAlert },
      ],
    },
    {
      title: 'Workspace',
      items: [
        { to: '/business/settings', label: 'Settings', icon: Settings },
        { to: '/business/partners', label: 'Accountant partners', icon: Users },
      ],
    },
    ACCOUNT,
  ],
}

// People invited to a business workspace (e.g. accountants) reach it from their own account.
const MEMBER_GROUP: NavGroup = { title: 'Business', items: [{ to: '/business', label: 'Business workspace', icon: Building2 }] }

function initials(name: string | null | undefined, email: string | undefined): string {
  const source = name?.trim() || email || '?'
  return source.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('')
}

function SidebarContent({ onNavigate }: { onNavigate: () => void }) {
  const { data: user } = useCurrentUser()
  const { data: workspaces } = useWorkspaces()
  const { data: plan } = usePlan()
  const logoutMutation = useLogout()
  const navigate = useNavigate()
  const accountType = user?.account_type ?? 'homeowner'
  const groups = [...NAV[accountType]]
  if (accountType !== 'business' && workspaces?.length) groups.splice(groups.length - 1, 0, MEMBER_GROUP)

  const handleLogout = () =>
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })

  return (
    <Stack sx={{ height: '100%' }}>
      <Box sx={{ px: 2.5, py: 2.25, borderBottom: `1px solid ${tokens.border}` }}>
        <Logo />
      </Box>

      <Box component="nav" aria-label="Main" sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <Stack spacing={2.5}>
          {groups.map((group, index) => (
            <Box key={group.title ?? index}>
              {group.title && (
                <Typography sx={{ px: 1.5, mb: 0.75, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.muted }}>
                  {group.title}
                </Typography>
              )}
              <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                {group.items.map((item) => (
                  <ListItemButton
                    key={item.to}
                    component={NavLink}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    sx={{
                      gap: 1.5,
                      borderRadius: '8px',
                      py: 1,
                      px: 1.5,
                      fontSize: 14,
                      fontWeight: 500,
                      color: tokens.body,
                      '&:hover': { bgcolor: '#F5F5F4' },
                      '&.active': { bgcolor: tokens.orangeSoft, color: tokens.orangeDark, fontWeight: 650 },
                    }}
                  >
                    <item.icon size={18} strokeWidth={1.9} aria-hidden="true" />
                    {item.label}
                  </ListItemButton>
                ))}
              </List>
            </Box>
          ))}
        </Stack>
      </Box>

      {accountType !== 'business' && (
        <Box sx={{ px: 2.5, pb: 2 }}>
          <Button component={NavLink} to="/projects/new" onClick={onNavigate} variant="outlined" fullWidth startIcon={<Plus size={18} />}>
            New project
          </Button>
        </Box>
      )}

      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', px: 2, py: 1.75, borderTop: `1px solid ${tokens.border}` }}>
        <Avatar sx={{ width: 36, height: 36, fontSize: 14, fontWeight: 700, bgcolor: tokens.orangeSoft, color: tokens.orangeDark }}>
          {initials(user?.full_name, user?.email)}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>{user?.full_name ?? user?.email ?? 'Your account'}</Typography>
          <Typography sx={{ fontSize: 12, color: tokens.muted }} noWrap>
            {plan ? `${plan.name}${plan.status === 'trialing' ? ' trial' : ''}` : user?.email}
          </Typography>
        </Box>
        <Tooltip title="Log out">
          <IconButton aria-label="Log out" onClick={handleLogout} disabled={logoutMutation.isPending} size="small">
            <LogOut size={18} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  )
}

/** Signed-in layout: permanent sidebar on desktop, slide-out menu on mobile. */
export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const paper = {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box' as const,
    borderRight: `1px solid ${tokens.border}`,
    bgcolor: 'background.paper',
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100svh', bgcolor: '#FFFFFF' }}>
      <Box
        component="header"
        sx={{
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
          gap: 1,
          position: 'fixed',
          inset: '0 0 auto 0',
          height: MOBILE_BAR_HEIGHT,
          px: 1,
          zIndex: (t) => t.zIndex.appBar,
          bgcolor: 'background.paper',
          borderBottom: `1px solid ${tokens.border}`,
        }}
      >
        <IconButton aria-label="Open menu" onClick={() => setMobileOpen(true)} sx={{ width: 48, height: 48 }}>
          <Menu size={24} />
        </IconButton>
        <Logo />
      </Box>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': paper }}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{ display: { xs: 'none', md: 'block' }, width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': paper }}
      >
        <SidebarContent onNavigate={() => {}} />
      </Drawer>

      <Box component="main" sx={{ flex: 1, minWidth: 0, pt: { xs: `${MOBILE_BAR_HEIGHT}px`, md: 0 } }}>
        <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 4 } }}>{children}</Box>
      </Box>
    </Box>
  )
}
