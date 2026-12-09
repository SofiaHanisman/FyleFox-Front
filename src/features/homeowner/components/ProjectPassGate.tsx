import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material'
import { ArrowRight, Check, LayoutDashboard } from 'lucide-react'

import { AppShell } from '../../../components/AppShell'
import { useCurrentUser } from '../../auth/hooks'
import { PLAN_CATALOG } from '../../plans/catalog'
import { usePlan } from '../../plans/hooks'
import { tokens } from '../../../theme'

const PROJECT_PASS = PLAN_CATALOG.find((plan) => plan.id === 'project_pass')!

/** Homeowners need Project Pass for the project dashboard; landlord accounts are covered by their own plans. */
function useProjectPassAccess() {
  const { data: user, isPending: userPending } = useCurrentUser()
  const { data: plan, isPending: planPending, isError } = usePlan()
  if (user?.account_type === 'landlord') return { pending: false, allowed: true }
  return { pending: userPending || (planPending && !isError), allowed: !!plan?.entitlements.projectDashboard }
}

function ProjectPassUpsell({ feature }: { feature: string }) {
  return (
    <Paper variant="outlined" component="section" aria-labelledby="project-pass-title" sx={{ borderRadius: '16px', borderWidth: 2, borderColor: tokens.orange, p: { xs: 2.5, sm: 4 }, maxWidth: 760 }}>
      <Stack spacing={2.5}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: tokens.orangeSoft, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <LayoutDashboard size={22} color={tokens.orangeDark} aria-hidden="true" />
          </Box>
          <Box>
            <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              {PROJECT_PASS.name} · {PROJECT_PASS.price}{PROJECT_PASS.period}
            </Typography>
            <Typography id="project-pass-title" component="h1" sx={{ fontSize: { xs: 22, sm: 26 }, fontWeight: 750, lineHeight: 1.2 }}>
              {feature} {feature.endsWith('s') ? 'come' : 'comes'} with {PROJECT_PASS.name}
            </Typography>
          </Box>
        </Stack>
        <Typography sx={{ color: tokens.body }}>
          Going ahead with a job? {PROJECT_PASS.name} gives you a project dashboard to track it from accepted quote to final invoice.
        </Typography>
        <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {PROJECT_PASS.points.filter((point) => point !== 'Everything above').map((point) => (
            <Stack component="li" key={point} direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Check size={18} color={tokens.orangeDark} aria-hidden="true" />
              <Typography sx={{ fontSize: 15 }}>{point}</Typography>
            </Stack>
          ))}
          <Stack component="li" direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Check size={18} color={tokens.orangeDark} aria-hidden="true" />
            <Typography sx={{ fontSize: 15 }}>Everything in QuoteAI</Typography>
          </Stack>
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button component={RouterLink} to="/plans" variant="contained" endIcon={<ArrowRight size={18} />}>
            Get {PROJECT_PASS.name}
          </Button>
          <Button component={RouterLink} to="/free-summary" variant="outlined">
            Compare quotes for free
          </Button>
        </Stack>
      </Stack>
    </Paper>
  )
}

/**
 * Shows the children only to accounts with the project dashboard; others see a Project Pass upgrade card.
 * Children mount only when allowed, so they don't request project data the backend would refuse.
 * With `shell`, the loading and upgrade states are wrapped in the app layout (for full pages).
 */
export function ProjectPassGate({ feature, shell = false, children }: { feature: string; shell?: boolean; children: ReactNode }) {
  const { pending, allowed } = useProjectPassAccess()
  if (allowed && !pending) return <>{children}</>
  const content = pending
    ? <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}><CircularProgress aria-label="Loading" /></Box>
    : <ProjectPassUpsell feature={feature} />
  return shell ? <AppShell>{content}</AppShell> : content
}
