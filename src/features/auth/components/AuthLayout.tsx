import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Link, Paper, Stack, Typography } from '@mui/material'

import { FoxLogo } from '../../../components/FoxLogo'
import { APP_NAME } from '../../../config'
import { tokens } from '../../../theme'

interface AuthLayoutProps {
  eyebrow: string
  title: string
  subtitle: string
  /** Right-hand side of the header, e.g. a link to the other auth page. */
  headerAction: ReactNode
  children: ReactNode
  footer: ReactNode
}

export function Logo() {
  return (
    <Link
      component={RouterLink}
      to="/"
      underline="none"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        fontWeight: 700,
        fontSize: 18,
        color: tokens.ink,
        '&:hover': { color: tokens.ink },
      }}
    >
      <FoxLogo size={36} />
      {APP_NAME}
    </Link>
  )
}

export function AuthLayout({ eyebrow, title, subtitle, headerAction, children, footer }: AuthLayoutProps) {
  return (
    <Box sx={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: `1px solid ${tokens.border}` }}>
        <Box
          component="nav"
          aria-label="Main"
          sx={{
            maxWidth: 1200,
            mx: 'auto',
            px: { xs: 2, sm: 4 },
            py: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Logo />
          {headerAction}
        </Box>
      </Box>

      <Box
        component="main"
        sx={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', px: 2, py: { xs: 4, sm: 8 } }}
      >
        <Stack spacing={3} sx={{ width: '100%', maxWidth: 460 }}>
          <Paper
            variant="outlined"
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: '16px',
              borderWidth: 1.5,
              borderColor: tokens.border,
              boxShadow: '0 12px 32px -12px rgba(194, 65, 12, 0.18)',
            }}
          >
            <Stack spacing={1} sx={{ mb: 4 }}>
              <Box sx={{ mb: 1 }}>
                <FoxLogo size={48} />
              </Box>
              <Typography variant="overline" component="p">
                {eyebrow}
              </Typography>
              <Typography variant="h1">{title}</Typography>
              <Typography sx={{ color: tokens.body, fontSize: 15, lineHeight: 1.55 }}>{subtitle}</Typography>
            </Stack>
            {children}
          </Paper>
          <Typography sx={{ textAlign: 'center', fontSize: 15, color: tokens.body }}>{footer}</Typography>
        </Stack>
      </Box>
    </Box>
  )
}
