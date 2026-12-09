import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { History } from 'lucide-react'

import { AppShell } from '../../../components/AppShell'
import { PageHeader } from '../../../components/PageLayout'
import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { MessagesCard } from '../components/MessagesCard'
import { ProjectDashboard } from '../components/ProjectDashboard'
import { ProjectCreateForm } from '../components/ProjectForms'
import { useCurrentProject, useProjects } from '../hooks'

export function HomeownerHomePage() {
  const { data: project, isPending, isError, error } = useCurrentProject()
  const { data: jobs } = useProjects()
  const pastJobs = jobs?.filter((job) => !job.isCurrent).length ?? 0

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
        <PageHeader title="Start your first project" subtitle="Add the quote you accepted to track changes, payments and the final invoice." />
        <Stack spacing={3}>
<<<<<<< HEAD
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Typography sx={{ color: tokens.muted }}>{pastJobs ? 'No job in progress' : 'No projects yet'}</Typography>
            {pastJobs > 0 && (
              <Button component={RouterLink} to="/jobs" variant="outlined" startIcon={<History size={18} />}>
                View {pastJobs} past {pastJobs === 1 ? 'job' : 'jobs'}
              </Button>
            )}
          </Stack>
          <ProjectCreateForm />
=======
          <ProjectCreateForm title={null} />
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
          <MessagesCard />
        </Stack>
      </AppShell>
    )
  }

  return (
    <AppShell>
<<<<<<< HEAD
      <ProjectDashboard project={project} />
=======
      <ProjectEntryDialog key={`${project.id}-${entryMode}`} projectId={project.id} mode={entryMode} onClose={() => setEntryMode(null)} />
      <PageHeader
        eyebrow="Current project"
        title={`${project.title}${project.location ? ` · ${project.location}` : ''}`}
        subtitle={`${project.traderName ? `With ${project.traderName}` : 'Trader not recorded'} · ${project.startedOn ? `started ${formatDate(project.startedOn)}` : 'Start date not set'} · ${project.completionDueOn ? `due to finish ${formatDate(project.completionDueOn)}` : 'Completion date not set'}`}
        actions={<Button variant="outlined" startIcon={<Wallet size={18} />} onClick={() => setEntryMode('payment')}>Record payment</Button>}
      />
      <Stack spacing={3}>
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
                See Landlord plan · £14.99/month →
              </Link>
            </Box>
          </Stack>
        </Box>
      </Stack>
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
    </AppShell>
  )
}
