import { Link as RouterLink, useParams } from 'react-router'
import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material'
import { ArrowLeft, ChevronRight, Plus } from 'lucide-react'

import { AppShell } from '../../../components/AppShell'
import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatPence } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { ProjectSummary } from '../api'
import { ProjectDashboard } from '../components/ProjectDashboard'
import { ProjectPassGate } from '../components/ProjectPassGate'
import { useProject, useProjects } from '../hooks'

const STATUS_LABEL: Record<string, string> = {
  agreed: 'Quote accepted', in_progress: 'In progress', invoiced: 'Final invoice', paid: 'Paid',
  closed: 'Finished', cancelled: 'Cancelled', requesting_quotes: 'Getting quotes', comparing: 'Comparing quotes',
}

function JobRow({ job }: { job: ProjectSummary }) {
  const to = job.isCurrent ? '/overview' : `/jobs/${job.id}`
  const facts = [
    job.traderName, job.location,
    job.finalQuotePence !== null ? `Final quote ${formatPence(job.finalQuotePence)}` : null,
    `Paid ${formatPence(job.paidPence)}`,
    job.invoiceCount ? `${job.invoiceCount} ${job.invoiceCount === 1 ? 'invoice' : 'invoices'} checked` : null,
  ].filter(Boolean)
  return (
    <Paper component={RouterLink} to={to} variant="outlined"
      sx={{ p: 2, borderRadius: '12px', display: 'flex', alignItems: 'center', gap: 2, textDecoration: 'none', color: 'inherit',
        borderColor: job.isCurrent ? tokens.orange : tokens.border, '&:hover': { bgcolor: tokens.cream } }}>
      <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{job.title}</Typography>
          <Chip size="small" label={job.isCurrent ? 'Current job' : STATUS_LABEL[job.status] ?? job.status}
            sx={{ fontWeight: 700, ...(job.isCurrent ? { bgcolor: tokens.orangeSoft, color: tokens.orangeDark } : {}) }} />
          {job.flaggedInvoiceCount > 0 && (
            <Chip size="small" label={`${job.flaggedInvoiceCount} invoice ${job.flaggedInvoiceCount === 1 ? 'needs' : 'need'} review`}
              sx={{ fontWeight: 700, bgcolor: '#FEE2E2', color: '#991B1B' }} />
          )}
        </Stack>
        <Typography sx={{ fontSize: 13, color: tokens.muted, overflowWrap: 'anywhere' }}>{facts.join(' · ')}</Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>
          {job.startedOn ? `Started ${formatDate(job.startedOn)}` : `Added ${formatDate(job.createdAt)}`}
          {job.completionDueOn ? ` · due ${formatDate(job.completionDueOn)}` : ''}
        </Typography>
      </Stack>
      <ChevronRight size={20} color={tokens.muted} />
    </Paper>
  )
}

function JobsList() {
  const { data: jobs, isPending, isError, error } = useProjects()
  const current = jobs?.filter((job) => job.isCurrent) ?? []
  const past = jobs?.filter((job) => !job.isCurrent) ?? []

  return (
    <AppShell>
      <Stack spacing={3}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, gap: 1.5 }}>
          <Stack spacing={0.5}>
            <Typography variant="h1">Jobs & invoices</Typography>
            <Typography sx={{ color: tokens.muted }}>Your current job and every past job, with its final quote, payments and invoice checks.</Typography>
          </Stack>
          <Button component={RouterLink} to="/projects/new" variant="outlined" startIcon={<Plus size={18} />}>Start a project</Button>
        </Stack>
        {isPending && <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}><CircularProgress aria-label="Loading jobs" /></Box>}
        {isError && <Alert severity="error">{getErrorMessage(error, 'We couldn’t load your jobs.')}</Alert>}
        {jobs && jobs.length === 0 && (
          <Paper variant="outlined" sx={{ p: 3, borderRadius: '12px' }}>
            <Typography sx={{ color: tokens.muted }}>No jobs yet. Start a project when you&apos;ve accepted a quote.</Typography>
          </Paper>
        )}
        {current.length > 0 && (
          <Stack spacing={1.5}>
            <Typography component="h2" sx={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', color: tokens.muted, textTransform: 'uppercase' }}>In progress</Typography>
            {current.map((job) => <JobRow key={job.id} job={job} />)}
          </Stack>
        )}
        {past.length > 0 && (
          <Stack spacing={1.5}>
            <Typography component="h2" sx={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', color: tokens.muted, textTransform: 'uppercase' }}>Past jobs</Typography>
            {past.map((job) => <JobRow key={job.id} job={job} />)}
          </Stack>
        )}
      </Stack>
    </AppShell>
  )
}

function JobDetail({ projectId }: { projectId: string }) {
  const { data: project, isPending, isError, error } = useProject(projectId)
  const back = <Button component={RouterLink} to="/jobs" startIcon={<ArrowLeft size={18} />} sx={{ alignSelf: 'flex-start' }}>All jobs</Button>
  return (
    <AppShell>
      {isPending && <Box sx={{ display: 'grid', placeItems: 'center', py: 12 }}><CircularProgress aria-label="Loading job" /></Box>}
      {isError && <Stack spacing={2}>{back}<Alert severity="error">{getErrorMessage(error, 'We couldn’t load this job.')}</Alert></Stack>}
      {project && <ProjectDashboard project={project} before={back} />}
    </AppShell>
  )
}

export function JobsPage() {
  return <ProjectPassGate feature="Jobs and past jobs" shell><JobsList /></ProjectPassGate>
}

export function JobDetailPage() {
  const { projectId = '' } = useParams()
  return <ProjectPassGate feature="Jobs and past jobs" shell><JobDetail key={projectId} projectId={projectId} /></ProjectPassGate>
}
