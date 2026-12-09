import { useState, type ReactNode } from 'react'
import { Link as RouterLink } from 'react-router'
import { CircleCheckBig, Plus, Wallet } from 'lucide-react'
import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'

import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatSignedPence } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { Project } from '../api'
import { useProjectActions } from '../hooks'
import { FinalQuoteCard } from './FinalQuoteCard'
import { InvoiceCheckCard } from './InvoiceCheckCard'
import { MessagesCard } from './MessagesCard'
import { MoneySummary } from './MoneySummary'
import { ProjectProgress } from './ProjectProgress'
import { ProjectEntryDialog, StartWorkButton } from './ProjectForms'
import { RowList, SectionCard } from './SectionCard'
import { UpcomingEvents } from './UpcomingEvents'

const VIA_LABEL = { email: 'email', text: 'text', call: 'phone', in_app: 'message' } as const

function FinishJobButton({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const { finish } = useProjectActions(project.id)
  return (
    <>
      <Button variant="outlined" startIcon={<CircleCheckBig size={18} />} onClick={() => setOpen(true)}>Mark job finished</Button>
      <Dialog open={open} onClose={finish.isPending ? undefined : () => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Mark “{project.title}” as finished?</DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: 14, color: tokens.body }}>
            It moves to Past jobs with its final quote, changes, payments and invoice checks. You can still open it any time.
          </Typography>
          {finish.isError && <Alert severity="error" sx={{ mt: 2 }}>{getErrorMessage(finish.error)}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={finish.isPending}>Cancel</Button>
          <Button variant="contained" disabled={finish.isPending} onClick={() => finish.mutate(undefined, { onSuccess: () => setOpen(false) })}>
            {finish.isPending ? 'Saving...' : 'Mark finished'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

/** The full job view, used for the current job on Overview and for any job opened from Past jobs. */
export function ProjectDashboard({ project, before }: { project: Project; before?: ReactNode }) {
  const [entryMode, setEntryMode] = useState<'change' | 'payment' | null>(null)
  const finished = project.status === 'closed' || project.status === 'cancelled'

  return (
    <>
      <ProjectEntryDialog key={`${project.id}-${entryMode}`} projectId={project.id} mode={entryMode} onClose={() => setEntryMode(null)} />
      <Stack spacing={3}>
        {before}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-end' } }}>
          <Stack spacing={0.5}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="h1">{project.title}{project.location ? ` · ${project.location}` : ''}</Typography>
              {finished && <Chip label="Finished" size="small" sx={{ fontWeight: 700 }} />}
            </Stack>
            <Typography sx={{ fontSize: 15, color: tokens.muted }}>
              {project.traderName ? `With ${project.traderName}` : 'Trader not recorded'} · {project.startedOn ? `started ${formatDate(project.startedOn)}` : 'Start date not set'} · {' '}
              {project.completionDueOn ? `due to finish ${formatDate(project.completionDueOn)}` : 'Completion date not set'}
            </Typography>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            {!finished && <FinishJobButton project={project} />}
            <Button variant="outlined" startIcon={<Wallet size={18} />} onClick={() => setEntryMode('payment')}>Record payment</Button>
          </Stack>
        </Stack>

        {finished && (
          <Alert severity="info" action={<Button component={RouterLink} to="/jobs" color="inherit" size="small">All jobs</Button>}>
            This job is finished. Its records are kept here for reference, warranties and disputes.
          </Alert>
        )}
        {!finished && project.stage && <ProjectProgress stage={project.stage} />}
        {!finished && (project.stage === 'quote_accepted' || project.stage === 'deposit_paid') && <StartWorkButton projectId={project.id} />}
        <MoneySummary project={project} />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.15fr 1fr' }, gap: 3, alignItems: 'start' }}>
          <Stack spacing={3}>
            <FinalQuoteCard key={`quote-${project.id}`} project={project} />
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
            {!finished && <MessagesCard />}
            <UpcomingEvents key={project.id} reminders={project.reminders} completionDueOn={finished ? null : project.completionDueOn} />
          </Stack>
        </Box>
      </Stack>
    </>
  )
}
