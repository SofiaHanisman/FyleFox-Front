import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, CircularProgress, Link, Stack, Typography } from '@mui/material'

import { AppShell } from '../../../components/AppShell'
import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatSignedPence } from '../../../lib/format'
import { tokens } from '../../../theme'
import { InvoiceCheckCard } from '../components/InvoiceCheckCard'
import { MessagesCard } from '../components/MessagesCard'
import { MoneySummary } from '../components/MoneySummary'
import { ProjectProgress } from '../components/ProjectProgress'
import { RowList, SectionCard } from '../components/SectionCard'
import { useCurrentProject } from '../hooks'

const VIA_LABEL = { email: 'email', text: 'text', call: 'phone', in_app: 'message' } as const

export function HomeownerHomePage() {
  const { data: project, isPending, isError, error } = useCurrentProject()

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

  return (
    <AppShell>
      <Stack spacing={3}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{ justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-end' } }}
        >
          <Stack spacing={0.5}>
            <Typography variant="h1">
              {project.title} · {project.location}
            </Typography>
            <Typography sx={{ fontSize: 15, color: tokens.muted }}>
              With {project.traderName} · started {formatDate(project.startedOn)} · due to finish{' '}
              {formatDate(project.completionDueOn)}
            </Typography>
          </Stack>
          <Button component={RouterLink} to="/documents" variant="outlined">
            + Add photo, receipt or message
          </Button>
        </Stack>

        <ProjectProgress stage={project.stage} />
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
            <InvoiceCheckCard invoiceEmail={project.invoiceEmail} />
            <SectionCard
              title="Agreed changes"
              action={
                <Button variant="outlined" size="small" sx={{ minHeight: 44, py: 1 }}>
                  + Log a change
                </Button>
              }
            >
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
            <MessagesCard traderName={project.traderName} messages={project.messages} />
            <SectionCard title="Coming up">
              <RowList
                rows={project.reminders.map((r) => ({
                  id: r.id,
                  label: r.title,
                  value: <span style={{ color: tokens.muted, whiteSpace: 'nowrap' }}>{r.due}</span>,
                }))}
              />
            </SectionCard>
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
