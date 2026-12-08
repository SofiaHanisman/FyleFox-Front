import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Alert, CircularProgress, MenuItem, TextField } from '@mui/material'

import { AppShell } from '../../../components/AppShell'
import { PageHeader, Panel } from '../../../components/PageLayout'
import { QueryError } from '../../landlord/components/LandlordPageFrame'
import type { Workspace } from '../api'
import { useActiveWorkspace } from '../hooks'
import { setWorkspaceId } from '../workspace'

function WorkspaceSwitcher() {
  const client = useQueryClient()
  const { workspaces, active } = useActiveWorkspace()
  if (!workspaces || workspaces.length < 2 || !active) return null
  return (
    <TextField
      select
      size="small"
      label="Workspace"
      value={active.ownerId}
      sx={{ minWidth: 220 }}
      onChange={(event) => {
        setWorkspaceId(event.target.value)
        void client.invalidateQueries({ queryKey: ['business'] })
      }}
    >
      {workspaces.map((space) => <MenuItem key={space.ownerId} value={space.ownerId}>{space.name} · {space.role}</MenuItem>)}
    </TextField>
  )
}

/** Signed-in frame for business workspace screens; children render once a workspace is available. */
export function BusinessPageFrame({ title, subtitle, action, children }: {
  title: string
  subtitle?: string
  action?: ReactNode
  children: (workspace: Workspace) => ReactNode
}) {
  const { active, isPending, error } = useActiveWorkspace()
  return (
    <AppShell>
      <PageHeader
        eyebrow={active ? `${active.name} · ${active.role}` : undefined}
        title={title}
        subtitle={subtitle}
        actions={<><WorkspaceSwitcher />{active && action}</>}
      />
      {isPending && <CircularProgress aria-label="Loading workspace" />}
      {error && <QueryError error={error} />}
      {!isPending && !error && !active && (
        <Alert severity="info">This section is for business accounts and people invited to a business workspace.</Alert>
      )}
      {active && children(active)}
    </AppShell>
  )
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return <Panel title={title} action={action}>{children}</Panel>
}
