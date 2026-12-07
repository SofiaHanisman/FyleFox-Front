import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material'

import { AppShell } from '../components/AppShell'
import { useCurrentUser } from '../features/auth/hooks'
import { PLAN_CATALOG, PRICE_NOTE } from '../features/plans/catalog'
import { usePlan, useSelectPlan } from '../features/plans/hooks'
import { getErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'
import { tokens } from '../theme'

export function PlansPage() {
  const { data: user } = useCurrentUser()
  const { data: current, isPending } = usePlan()
  const select = useSelectPlan()
  const plans = PLAN_CATALOG.filter((plan) => user && plan.accounts.includes(user.account_type))

  return (
    <AppShell>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h1">Plans & billing</Typography>
          <Typography sx={{ color: tokens.muted, mt: 0.5 }}>
            {isPending ? 'Loading your plan…' : `You are on ${current?.name ?? 'Quote Check'}${current?.endsAt ? ` until ${formatDate(current.endsAt)}` : ''}.`}
          </Typography>
        </Box>
        <Alert severity="info">Demo checkout: switching plan unlocks its features immediately and no payment is taken. {PRICE_NOTE}</Alert>
        {select.isError && <Alert severity="error">{getErrorMessage(select.error)}</Alert>}
        {isPending ? <CircularProgress aria-label="Loading plans" /> : (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', xl: 'repeat(3, 1fr)' }, gap: 2 }}>
            {plans.map((plan) => {
              const isCurrent = plan.id === current?.plan
              return (
                <Paper key={plan.id} variant="outlined" sx={{ p: 3, borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: 1.5, borderColor: isCurrent ? tokens.orange : undefined, borderWidth: isCurrent ? 2 : 1 }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Typography component="h2" sx={{ fontSize: 19, fontWeight: 750 }}>{plan.name}</Typography>
                    {isCurrent ? <Chip size="small" color="primary" label="Current plan" /> : plan.badge && <Chip size="small" label={plan.badge} />}
                  </Stack>
                  <Typography sx={{ fontSize: 32, fontWeight: 750, lineHeight: 1.1 }}>
                    {plan.price} <Typography component="span" sx={{ fontSize: 13, color: tokens.muted, fontWeight: 400 }}>{plan.period}</Typography>
                  </Typography>
                  <Typography sx={{ color: tokens.muted, fontSize: 13 }}>{plan.audience}</Typography>
                  <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.5, fontSize: 14, color: tokens.body }}>
                    {plan.points.map((point) => <li key={point}>{point}</li>)}
                  </Stack>
                  <Button variant={isCurrent ? 'outlined' : 'contained'} disabled={isCurrent || select.isPending} onClick={() => select.mutate(plan.id)} sx={{ mt: 'auto' }}>
                    {isCurrent ? 'Your current plan' : plan.id === 'free' ? 'Switch to free' : `Switch to ${plan.name}`}
                  </Button>
                </Paper>
              )
            })}
          </Box>
        )}
      </Stack>
    </AppShell>
  )
}
