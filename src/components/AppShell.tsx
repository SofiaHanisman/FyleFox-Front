import { useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router'
import {
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  Stack,
  Typography,
} from '@mui/material'

import { Logo } from '../features/auth/components/AuthLayout'
import { useCurrentUser, useLogout } from '../features/auth/hooks'
import { tokens } from '../theme'

const DRAWER_WIDTH = 264
const MOBILE_BAR_HEIGHT = 64

const NAV = [
  { to: '/overview', label: 'Overview', end: true },
  { to: '/messages', label: 'Messages', badge: 'messages' as const },
  { to: '/quotes', label: 'Quotes & comparison' },
  { to: '/documents', label: 'Documents' },
  { to: '/supplier-checks', label: 'Supplier checks' },
  { to: '/reminders', label: 'Reminders' },
  { to: '/compliance', label: 'Compliance hub', landlordOnly: true },
  { to: '/traders', label: 'Traders', landlordOnly: true },
  { to: '/tax', label: 'Tax & exports', landlordOnly: true },
  { to: '/plans', label: 'Plans & billing' },
]

function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function SidebarContent({ onNavigate }: { onNavigate: () => void }) {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const navigate = useNavigate()

  const handleLogout = () =>
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })

  return (
    <Stack spacing={3} sx={{ height: '100%', p: 2.5 }}>
      <Box sx={{ px: 1 }}>
        <Logo />
      </Box>

      <Box component="nav" aria-label="Project">
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          {NAV.filter((item) => !item.landlordOnly || user?.account_type === 'landlord').map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              end={'end' in item ? item.end : undefined}
              onClick={onNavigate}
              sx={{
                borderRadius: '8px',
                py: 1.25,
                fontSize: 15,
                color: tokens.ink,
                justifyContent: 'space-between',
                '&.active': { bgcolor: tokens.orangeSoft, color: tokens.orangeDark, fontWeight: 600 },
              }}
            >
              {item.label}
            </ListItemButton>
          ))}
        </List>
      </Box>

      <Button
        component={NavLink}
        to="/projects/new"
        onClick={onNavigate}
        variant="outlined"
        sx={{ justifyContent: 'flex-start', borderStyle: 'dashed', '&:hover': { borderStyle: 'dashed' } }}
      >
        + Start another project
      </Button>

      <Box sx={{ flex: 1 }} />

      <Box sx={{ borderTop: `1px solid ${tokens.border}`, pt: 2 }}>
        <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>
          {user?.full_name ?? 'Your account'}
        </Typography>
        <Typography sx={{ fontSize: 13, color: tokens.muted, mb: 1 }} noWrap>
          {user?.email}
        </Typography>
        <Button variant="outlined" fullWidth onClick={handleLogout} disabled={logoutMutation.isPending}>
          Log out
        </Button>
      </Box>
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
    <Box sx={{ display: 'flex', minHeight: '100svh', bgcolor: 'background.default' }}>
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
          <MenuIcon />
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
        <Box sx={{ maxWidth: 1200, mx: 'auto', p: { xs: 2, sm: 4 } }}>{children}</Box>
      </Box>
    </Box>
  )
}
