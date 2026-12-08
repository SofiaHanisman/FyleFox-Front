import { useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Button, Chip, Paper, Stack, TextField, Typography } from '@mui/material'

import { AppShell } from '../../components/AppShell'
import { PageHeader } from '../../components/PageLayout'
import { tokens } from '../../theme'
import { usePlan } from '../plans/hooks'
import { DemoBanner } from './DemoBanner'

const savedChecks = [
  { id: 1, title: 'Boiler replacement', quotes: 3, checked: '3 Dec 2026' },
  { id: 2, title: 'Bathroom renovation', quotes: 2, checked: '28 Nov 2026' },
]

type Result = 'passed' | 'not_found' | 'missing_on_quote'
const LABELS: Record<Result, { label: string; color: 'success' | 'error' | 'warning' }> = {
  passed: { label: 'Found', color: 'success' }, not_found: { label: 'Not found', color: 'error' }, missing_on_quote: { label: 'Missing on quote', color: 'warning' },
}

// Fake lookup: any 8-digit number counts as found, so the flow can be shown without live registers.
const lookup = (value: string): Result => (!value ? 'missing_on_quote' : /^\d{6,8}$/.test(value) ? 'passed' : 'not_found')

export function QuotesPage() {
  const { data: plan } = usePlan()
  const enabled = !!plan?.entitlements.quoteAi
  const [results, setResults] = useState<{ name: string; checks: [string, Result][] } | null>(null)

  const run = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setResults({ name: String(form.get('name')), checks: [
      ['Companies House', lookup(String(form.get('companyNumber')).trim())],
      ['Gas Safe register', lookup(String(form.get('gasSafe')).trim())],
      ['Trade body membership', lookup(String(form.get('tradeBody')).trim())],
    ] })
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

        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
          <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750, mb: 1 }}>Trader check</Typography>
          <DemoBanner>Demo only: no real register is searched. Enter any 6 to 8 digit number to see a “found” result.</DemoBanner>
          {!enabled && <Alert severity="warning" sx={{ mt: 1 }} action={<Button component={RouterLink} to="/plans" color="inherit" size="small">View plans</Button>}>Trader checks need QuoteAI or a higher plan.</Alert>}
          <Stack component="form" onSubmit={run} spacing={1.5} sx={{ mt: 2, maxWidth: 480 }}>
            <TextField required label="Trader name" name="name" disabled={!enabled} />
            <TextField label="Companies House number" name="companyNumber" disabled={!enabled} />
            <TextField label="Gas Safe number" name="gasSafe" disabled={!enabled} />
            <TextField label="Trade body membership number" name="tradeBody" disabled={!enabled} />
            <Button type="submit" variant="contained" disabled={!enabled} sx={{ alignSelf: 'flex-start' }}>Run checks (demo)</Button>
          </Stack>
          {results && (
            <Stack spacing={1} sx={{ mt: 2 }} aria-live="polite">
              <Typography sx={{ fontWeight: 700 }}>{results.name}</Typography>
              {results.checks.map(([name, result]) => (
                <Stack key={name} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Typography sx={{ width: 190, fontSize: 14 }}>{name}</Typography>
                  <Chip size="small" color={LABELS[result].color} label={LABELS[result].label} />
                </Stack>
              ))}
            </Stack>
          )}
        </Paper>
      </Stack>
    </AppShell>
  )
}
