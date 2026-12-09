import { useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { Button, Paper, Stack, TextField, Typography } from '@mui/material'

import { AppShell } from '../../components/AppShell'
import { PageHeader } from '../../components/PageLayout'
import { tokens } from '../../theme'
import { usePlan } from '../plans/hooks'
import { TraderCheck } from '../quotes/components/TraderCheck'
import { DemoBanner } from './DemoBanner'

const savedChecks = [
  { id: 1, title: 'Boiler replacement', quotes: 3, checked: '3 Dec 2026' },
  { id: 2, title: 'Bathroom renovation', quotes: 2, checked: '28 Nov 2026' },
]

export function QuotesPage() {
  const { data: plan } = usePlan()
  const enabled = !!plan?.entitlements.quoteAi
  const [traderName, setTraderName] = useState('')
  const [checked, setChecked] = useState<string | null>(null)

  const run = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setChecked(traderName.trim())
  }

  return (
    <AppShell>
      <Stack spacing={2.5}>
        <PageHeader title="Quotes & comparison" />
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 2, alignItems: { sm: 'center' } }}>
            <Typography sx={{ color: tokens.body }}>Drop in up to {enabled ? 4 : 2} quotes for a side-by-side summary.</Typography>
            <Button component={RouterLink} to="/free-summary" variant="contained">Compare quotes</Button>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
          <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750, mb: 1 }}>Previous checks</Typography>
          <DemoBanner>Demo only: quote checks are not stored yet, so these are samples.</DemoBanner>
          {savedChecks.map((check) => (
            <Stack key={check.id} direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', py: 1.25, borderBottom: `1px solid ${tokens.border}` }}>
              <Typography sx={{ fontSize: 14 }}>{check.title} · {check.quotes} quotes · {check.checked}</Typography>
              <Button component={RouterLink} to="/free-summary" size="small" disabled={!enabled}>Re-check</Button>
            </Stack>
          ))}
          {!enabled && <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 1 }}>Unlimited re-checks come with QuoteAI.</Typography>}
        </Paper>

        <TraderCheck unlocked={enabled} traders={checked ? [{ name: checked }] : []} emptyText="Enter a trader's name to get the register links.">
          <Stack component="form" onSubmit={run} direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
            <TextField required size="small" label="Trader or business name" value={traderName} disabled={!enabled}
              onChange={(event) => setTraderName(event.target.value)} sx={{ minWidth: 280 }} slotProps={{ htmlInput: { maxLength: 200 } }} />
            <Button type="submit" variant="outlined" disabled={!enabled || !traderName.trim()}>Check this trader</Button>
          </Stack>
        </TraderCheck>
      </Stack>
    </AppShell>
  )
}
