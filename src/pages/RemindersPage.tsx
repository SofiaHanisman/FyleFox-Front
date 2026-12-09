import { CircularProgress, Paper, Stack, Typography } from '@mui/material'

import { AppShell } from '../components/AppShell'
import { PageHeader } from '../components/PageLayout'
import { formatDate } from '../lib/format'
import { tokens } from '../theme'
import { useCurrentUser } from '../features/auth/hooks'
import { ProjectPassGate } from '../features/homeowner/components/ProjectPassGate'
import { useCurrentProject } from '../features/homeowner/hooks'
import { useLandlordOverview } from '../features/landlord/hooks'

function Landlord() {
  const { data, isPending } = useLandlordOverview()
  return <List items={data?.events} pending={isPending} />
}

function Homeowner() {
  const { data, isPending } = useCurrentProject()
  return <List items={data?.reminders} pending={isPending} />
}

function List({ items, pending }: { items?: { id: string; title: string; due: string | null }[]; pending: boolean }) {
  if (pending) return <CircularProgress aria-label="Loading reminders" />
  const sorted = [...(items ?? [])].sort((first, second) => (first.due ?? '9999').localeCompare(second.due ?? '9999'))
  return (
    <Paper variant="outlined" sx={{ borderRadius: '8px' }}>
      {sorted.length === 0 && <Typography sx={{ p: 2, color: tokens.muted }}>Nothing coming up.</Typography>}
      {sorted.map((item) => (
        <Stack key={item.id} direction="row" sx={{ justifyContent: 'space-between', gap: 2, p: 1.5, borderBottom: `1px solid ${tokens.border}` }}>
          <Typography sx={{ fontSize: 14 }}>{item.title}</Typography>
          <Typography sx={{ fontSize: 13, color: tokens.muted, flexShrink: 0 }}>{item.due ? formatDate(item.due) : 'No date'}</Typography>
        </Stack>
      ))}
    </Paper>
  )
}

export function RemindersPage() {
  const { data: user } = useCurrentUser()
  return (
    <AppShell>
      <PageHeader title="Reminders" />
      <Stack spacing={2.5}>
<<<<<<< HEAD
        <Typography variant="h1">Reminders</Typography>
        {user?.account_type === 'landlord' ? <Landlord /> : <ProjectPassGate feature="Reminders"><Homeowner /></ProjectPassGate>}
=======
        {user?.account_type === 'landlord' ? <Landlord /> : <Homeowner />}
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
      </Stack>
    </AppShell>
  )
}
