import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Stack, Typography } from '@mui/material'

import { tokens } from '../theme'

/** Title row shared by every signed-in page. */
export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <Stack direction={{ xs: 'column', md: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-end' }, gap: 2, pb: 3, mb: 3, borderBottom: `1px solid ${tokens.border}` }}>
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && <Typography sx={{ color: tokens.muted, fontSize: 13, mb: 0.5 }}>{eyebrow}</Typography>}
        <Typography variant="h1">{title}</Typography>
        {subtitle && <Typography component="div" sx={{ color: tokens.muted, fontSize: 14, mt: 0.75, maxWidth: 720 }}>{subtitle}</Typography>}
      </Box>
      {actions && <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' }, flexShrink: 0 }}>{actions}</Stack>}
    </Stack>
  )
}

/** A bordered white block with a heading; the basic unit of every dashboard. */
export function Panel({ title, action, children, id }: { title: string; action?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <Box component="section" id={id} sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: '#FFFFFF', border: `1px solid ${tokens.border}`, borderRadius: '10px', minWidth: 0, scrollMarginTop: 80 }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Typography component="h2" sx={{ fontSize: 16, fontWeight: 700 }}>{title}</Typography>
        {action}
      </Stack>
      {children}
    </Box>
  )
}

/** One headline number; links through when `to` is given. */
export function StatCard({ label, value, hint, to, tone = 'default' }: { label: string; value: ReactNode; hint?: string; to?: string; tone?: 'default' | 'warning' }) {
  const sx = {
    display: 'block', p: 2, bgcolor: '#FFFFFF', border: `1px solid ${tokens.border}`, borderRadius: '10px', color: tokens.ink, textDecoration: 'none',
    borderTop: `3px solid ${tone === 'warning' ? tokens.orangeBright : tokens.border}`,
  }
  const body = (
    <>
      <Typography sx={{ fontSize: 13, color: tokens.muted, fontWeight: 500 }}>{label}</Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 750, lineHeight: 1.2, mt: 0.5 }}>{value}</Typography>
      {hint && <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 0.5 }}>{hint}</Typography>}
    </>
  )
  return to
    ? <Box component={RouterLink} to={to} sx={{ ...sx, '&:hover': { borderColor: tokens.orange } }}>{body}</Box>
    : <Box sx={sx}>{body}</Box>
}

export function StatRow({ children }: { children: ReactNode }) {
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.5, mb: 3 }}>{children}</Box>
}
