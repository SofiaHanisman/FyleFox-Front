import { useState } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'

import { AppShell } from '../components/AppShell'
import { PageHeader } from '../components/PageLayout'
import { useCurrentUser } from '../features/auth/hooks'
import { UsageMeter } from '../features/business/components/UsageMeter'
import { useActiveWorkspace, useJoinPilot, usePilot, useUsage } from '../features/business/hooks'
import type { BillingPeriod } from '../features/plans/api'
import { BUSINESS_TERMS, PLAN_CATALOG, PRICE_NOTE } from '../features/plans/catalog'
import { usePlan, useSelectPlan, useStartTrial } from '../features/plans/hooks'
import { getErrorMessage } from '../lib/api'
import { formatDate, formatPenceExact } from '../lib/format'
import { tokens } from '../theme'

function PilotCard() {
  const { data } = usePilot()
  const join = useJoinPilot()
  if (!data) return null
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
      <Stack spacing={1}>
        <Typography sx={{ fontWeight: 750 }}>Pilot programme</Typography>
        {data.enrolled ? (
          <Typography sx={{ fontSize: 14, color: tokens.body }}>
            You’re in the pilot. Plans chosen until {formatDate(data.pilotEndsAt!)} are free, then half price until {formatDate(data.discountEndsAt!)}.
            {' '}Current pricing: <strong>{data.currentPricing === 'free' ? 'free' : data.currentPricing === 'half_price' ? '50% off' : 'full price'}</strong>.
          </Typography>
        ) : (
          <>
            <Typography sx={{ fontSize: 14, color: tokens.body }}>
              The first {data.places} businesses use FylFox free for a 6-week pilot, then get 50% off for 12 months in return for feedback. {data.placesLeft} place{data.placesLeft === 1 ? '' : 's'} left.
            </Typography>
            {join.isError && <Alert severity="error">{getErrorMessage(join.error)}</Alert>}
            <Button variant="outlined" disabled={data.placesLeft === 0 || join.isPending} onClick={() => join.mutate()} sx={{ alignSelf: 'flex-start' }}>
              Join the pilot
            </Button>
          </>
        )}
      </Stack>
    </Paper>
  )
}

function BusinessExtras() {
  const { data: current } = usePlan()
  const { active } = useActiveWorkspace()
  const usage = useUsage(active?.role === 'owner')
  const trial = useStartTrial()
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
      <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
        {usage.data ? <UsageMeter usage={usage.data} /> : (
          <Stack spacing={1}>
            <Typography sx={{ fontWeight: 750 }}>Free trial</Typography>
            <Typography sx={{ fontSize: 14, color: tokens.body }}>14 days of Growth with 50 documents. No card needed.</Typography>
          </Stack>
        )}
        {current?.status !== 'trialing' && (
          <Stack spacing={1} sx={{ mt: 1.5 }}>
            {trial.isError && <Alert severity="error">{getErrorMessage(trial.error)}</Alert>}
            <Button variant="outlined" disabled={trial.isPending} onClick={() => trial.mutate()} sx={{ alignSelf: 'flex-start' }}>Start 14-day free trial</Button>
          </Stack>
        )}
      </Paper>
      <PilotCard />
    </Box>
  )
}

export function PlansPage() {
  const { data: user } = useCurrentUser()
  const { data: current, isPending } = usePlan()
  const select = useSelectPlan()
  const [billing, setBilling] = useState<BillingPeriod>('monthly')
  const business = user?.account_type === 'business'
  const plans = PLAN_CATALOG.filter((plan) => user && plan.accounts.includes(user.account_type))
  const describe = () => {
    if (!current) return 'Loading your plan…'
    const until = current.endsAt ? ` until ${formatDate(current.endsAt)}` : ''
    const period = current.billingPeriod === 'yearly' ? 'a year' : current.billingPeriod === 'monthly' ? 'a month' : 'one-off'
    const paid = current.pricePence !== null && current.status !== 'trialing' ? ` (${formatPenceExact(current.pricePence)} ${period})` : ''
    return `You are on ${current.name}${current.status === 'trialing' ? ' (free trial)' : ''}${paid}${until}.`
  }

  return (
    <AppShell>
      <PageHeader title="Plans & billing" subtitle={isPending ? 'Loading your plan…' : describe()} />
      <Stack spacing={3}>
        <Alert severity="info">Demo checkout: switching plan unlocks its features immediately and no payment is taken. {PRICE_NOTE}</Alert>
        {select.isError && <Alert severity="error">{getErrorMessage(select.error)}</Alert>}
        {business && <BusinessExtras />}
        {business && (
          <ToggleButtonGroup exclusive size="small" value={billing} onChange={(_, value: BillingPeriod | null) => value && setBilling(value)} sx={{ alignSelf: 'flex-start' }}>
            <ToggleButton value="monthly">Monthly</ToggleButton>
            <ToggleButton value="yearly">Yearly · 2 months free</ToggleButton>
          </ToggleButtonGroup>
        )}
        {isPending ? <CircularProgress aria-label="Loading plans" /> : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: 2 }}>
            {plans.map((plan) => {
              const yearly = billing === 'yearly' && !!plan.yearlyPrice
              const trialing = current?.status === 'trialing'
              const isCurrent = plan.id === current?.plan && (trialing || !plan.yearlyPrice || (current.billingPeriod === 'yearly') === yearly)
              return (
                <Paper key={plan.id} variant="outlined" sx={{ p: 3, borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: 1.5, borderColor: isCurrent ? tokens.orange : undefined, borderWidth: isCurrent ? 2 : 1 }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography component="h2" sx={{ fontSize: 19, fontWeight: 750 }}>{plan.name}</Typography>
                    {isCurrent ? <Chip size="small" color="primary" label={trialing ? 'Trial' : 'Current plan'} /> : plan.badge && <Chip size="small" label={plan.badge} />}
                  </Stack>
                  <Typography sx={{ fontSize: 32, fontWeight: 750, lineHeight: 1.1 }}>
                    {yearly ? plan.yearlyPrice : plan.price} <Typography component="span" sx={{ fontSize: 13, color: tokens.muted, fontWeight: 400 }}>{yearly ? '/year' : plan.period}</Typography>
                  </Typography>
                  <Typography sx={{ color: tokens.muted, fontSize: 13 }}>{plan.audience}</Typography>
                  <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.5, fontSize: 14, color: tokens.body }}>
                    {plan.points.map((point) => <li key={point}>{point}</li>)}
                  </Stack>
                  <Button
                    variant={isCurrent && !trialing ? 'outlined' : 'contained'}
                    disabled={(isCurrent && !trialing) || select.isPending}
                    onClick={() => select.mutate({ plan: plan.id, billingPeriod: yearly ? 'yearly' : 'monthly' })}
                    sx={{ mt: 'auto' }}
                  >
                    {isCurrent && !trialing ? 'Your current plan' : plan.id === 'free' ? 'Switch to free' : `Choose ${plan.name}${yearly ? ' yearly' : ''}`}
                  </Button>
                </Paper>
              )
            })}
          </Box>
        )}
        {business && (
          <Stack spacing={0.5}>
            {BUSINESS_TERMS.map(([term, detail]) => (
              <Typography key={term} sx={{ fontSize: 13, color: tokens.body }}><strong>{term}:</strong> {detail}</Typography>
            ))}
          </Stack>
        )}
      </Stack>
    </AppShell>
  )
}
