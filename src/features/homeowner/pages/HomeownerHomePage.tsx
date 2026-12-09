import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { History } from 'lucide-react'

import { AppShell } from '../../../components/AppShell'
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
        <Stack spacing={3}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Typography sx={{ color: tokens.muted }}>{pastJobs ? 'No job in progress' : 'No projects yet'}</Typography>
            {pastJobs > 0 && (
              <Button component={RouterLink} to="/jobs" variant="outlined" startIcon={<History size={18} />}>
                View {pastJobs} past {pastJobs === 1 ? 'job' : 'jobs'}
              </Button>
            )}
          </Stack>
          <ProjectCreateForm />
          <MessagesCard />
        </Stack>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <ProjectDashboard project={project} />
    </AppShell>
  )
}
