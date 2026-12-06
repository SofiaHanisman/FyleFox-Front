import { Link as RouterLink } from 'react-router'
import { useState } from 'react'
import { Plus, Wallet } from 'lucide-react'
import { Alert, Box, Button, CircularProgress, Link, Stack, Typography } from '@mui/material'

import { AppShell } from '../../../components/AppShell'
import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatSignedPence } from '../../../lib/format'
import { tokens } from '../../../theme'
import { InvoiceCheckCard } from '../components/InvoiceCheckCard'
import { MessagesCard } from '../components/MessagesCard'
import { MoneySummary } from '../components/MoneySummary'
import { ProjectProgress } from '../components/ProjectProgress'
import { ProjectCreateForm, ProjectEntryDialog, StartWorkButton } from '../components/ProjectForms'
import { RowList, SectionCard } from '../components/SectionCard'
import { UpcomingEvents } from '../components/UpcomingEvents'
import { useCurrentProject } from '../hooks'

const VIA_LABEL = { email: 'email', text: 'text', call: 'phone', in_app: 'message' } as const

export function HomeownerHomePage() {
  const { data: project, isPending, isError, error } = useCurrentProject()
  const [entryMode, setEntryMode] = useState<'change' | 'payment' | null>(null)

  if (isPending) {
    return (
      <AppShell>
        <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}>
          <CircularProgress aria-label="Loading your project" />
        </Box>
      </AppShell>
    )
  }

  if (isError) {
    return (
      <AppShell>
        <Alert severity="error">{getErrorMessage(error, 'We couldn’t load your project.')}</Alert>
      </AppShell>
    )
  }

  if (!project) {
    return (
      <AppShell>
        <Stack spacing={3}>
          <Typography sx={{ color: tokens.muted }}>No projects yet</Typography>
          <ProjectCreateForm />
          <MessagesCard />
        </Stack>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <ProjectEntryDialog key={`${project.id}-${entryMode}`} projectId={project.id} mode={entryMode} onClose={() => setEntryMode(null)} />
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-end' } }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h1">
              {project.title}{project.location ? ` · ${project.location}` : ''}
            </Typography>
            <Typography sx={{ fontSize: 15, color: tokens.muted }}>
              {project.traderName ? `With ${project.traderName}` : 'Trader not recorded'} · {project.startedOn ? `started ${formatDate(project.startedOn)}` : 'Start date not set'} · {' '}
              {project.completionDueOn ? `due to finish ${formatDate(project.completionDueOn)}` : 'Completion date not set'}
            </Typography>
          </Stack>
          <Button variant="outlined" startIcon={<Wallet size={18} />} onClick={() => setEntryMode('payment')}>
            Record payment
          </Button>
        </Stack>

        {project.stage && <ProjectProgress stage={project.stage} />}
        {(project.stage === 'quote_accepted' || project.stage === 'deposit_paid') && <StartWorkButton projectId={project.id} />}
        <MoneySummary project={project} />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.15fr 1fr' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          <Stack spacing={3}>
            <InvoiceCheckCard key={project.id} project={project} />
            <SectionCard
              title="Agreed changes"
              action={
                <Button variant="outlined" size="small" startIcon={<Plus size={18} />} onClick={() => setEntryMode('change')} sx={{ minHeight: 44, py: 1 }}>
                  Log a change
                </Button>
              }
            >
              {project.changes.length === 0 && <Typography sx={{ fontSize: 14, color: tokens.muted }}>No agreed changes</Typography>}
              <RowList
                rows={project.changes.map((c) => ({
                  id: c.id,
                  label: `${c.description} · agreed by ${VIA_LABEL[c.agreedVia]} ${formatDate(c.agreedOn)}`,
                  value: <strong style={{ whiteSpace: 'nowrap' }}>{formatSignedPence(c.amountPence)}</strong>,
                }))}
              />
            </SectionCard>
          </Stack>

          <Stack spacing={3}>
            <MessagesCard />
            <UpcomingEvents key={project.id} reminders={project.reminders} completionDueOn={project.completionDueOn} />
            <Box sx={{ bgcolor: tokens.orangeSoft, borderRadius: '14px', p: 2.5 }}>
              <Typography sx={{ fontWeight: 700 }}>Own a rental property too?</Typography>
              <Typography sx={{ fontSize: 14, color: tokens.body, mb: 1 }}>
                Track every job across your properties with the Landlord plan.
              </Typography>
              <Link component={RouterLink} to="/plans" sx={{ display: 'inline-block', py: 1 }}>
                See Landlord plan · £9.99/month →
              </Link>
            </Box>
          </Stack>
        </Box>
      </Stack>
    </AppShell>
  )
}
