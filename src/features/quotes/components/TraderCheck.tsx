import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, Chip, Link, Paper, Stack, Typography } from '@mui/material'
import { ArrowRight, Clock, ExternalLink, Lock, ShieldCheck } from 'lucide-react'

import { tokens } from '../../../theme'

/**
 * Registers a trader can be checked against. Automatic lookups aren't connected yet, so each one is shown
 * as "data source pending" with a link to the official register for a manual check meanwhile.
 */
const REGISTERS = [
  {
    name: 'Companies House',
    checks: 'Is the business registered and still active? Sole traders won’t appear here.',
    url: (trader: string) => `https://find-and-update.company-information.service.gov.uk/search?q=${encodeURIComponent(trader)}`,
    linkLabel: 'Search Companies House',
  },
  {
    name: 'Gas Safe Register',
    checks: 'Needed for any gas work, such as boilers, hobs and gas fires. Ask for their licence number.',
    url: () => 'https://www.gassaferegister.co.uk/',
    linkLabel: 'Open Gas Safe Register',
  },
  {
    name: 'Trade body membership',
    checks: 'If the quote claims membership (e.g. TrustMark, NICEIC, FMB), confirm it on that body’s own site.',
    url: () => 'https://www.trustmark.org.uk/',
    linkLabel: 'Open TrustMark',
  },
] as const

export interface TraderToCheck {
  /** e.g. "Quote A" */
  label?: string
  name: string | null
}

function Header() {
  return (
    <Stack spacing={0.25}>
      <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Trader checks · QuoteAI</Typography>
      <Typography id="trader-check-title" component="h2" sx={{ fontSize: { xs: 18, sm: 20 }, fontWeight: 750 }}>Check who you’re hiring</Typography>
    </Stack>
  )
}

export function TraderCheck({ traders, unlocked, emptyText = 'No trader name was found on your quotes.', children }: {
  traders: TraderToCheck[]; unlocked: boolean; emptyText?: string; children?: ReactNode
}) {
  if (!unlocked) {
    return (
      <Paper component="section" aria-labelledby="trader-check-title" variant="outlined" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5 }}>
          <Stack spacing={0.5}>
            <Header />
            <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <Lock size={14} color={tokens.orangeDark} />
              <Typography sx={{ fontSize: 14, color: tokens.body }}>Companies House, Gas Safe and trade body checks are included with QuoteAI.</Typography>
            </Stack>
          </Stack>
          <Button component={RouterLink} to="/pricing" variant="contained" endIcon={<ArrowRight size={18} />} sx={{ flexShrink: 0 }}>Get QuoteAI</Button>
        </Stack>
      </Paper>
    )
  }

  return (
    <Paper component="section" aria-labelledby="trader-check-title" variant="outlined" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 } }}>
      <Stack spacing={2}>
        <Header />
        <Alert severity="info" icon={<Clock size={20} />}>
          <strong>Automatic checks: data source pending.</strong> We&apos;re connecting to official register data. Until then,
          use the links to check each register yourself. It takes a couple of minutes and is worth doing before you pay a deposit.
        </Alert>
        {children}
        {traders.length === 0 && <Typography sx={{ fontSize: 14, color: tokens.muted }}>{emptyText}</Typography>}
        {traders.map((trader, index) => (
          <Box key={`${trader.label ?? ''}-${index}`} sx={{ border: `1px solid ${tokens.border}`, borderRadius: '12px', p: 2 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
              <ShieldCheck size={18} color={tokens.orange} />
              <Typography sx={{ fontWeight: 750 }}>
                {trader.label ? `${trader.label} · ` : ''}{trader.name ?? 'Trader name not shown on the quote'}
              </Typography>
            </Stack>
            <Stack spacing={1.25}>
              {REGISTERS.map((register) => (
                <Stack key={register.name} direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }}
                  sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', borderTop: `1px solid ${tokens.orangeSoft}`, pt: 1.25 }}>
                  <Stack sx={{ minWidth: 0 }}>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{register.name}</Typography>
                      <Chip size="small" label="Data source pending" sx={{ fontWeight: 700, bgcolor: '#F5F5F4', color: tokens.muted }} />
                    </Stack>
                    <Typography sx={{ fontSize: 12, color: tokens.muted }}>{register.checks}</Typography>
                  </Stack>
                  <Link href={register.url(trader.name ?? '')} target="_blank" rel="noopener noreferrer"
                    sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 13, fontWeight: 600, flexShrink: 0 }}>
                    {register.linkLabel}<ExternalLink size={13} />
                  </Link>
                </Stack>
              ))}
            </Stack>
          </Box>
        ))}
      </Stack>
    </Paper>
  )
}
