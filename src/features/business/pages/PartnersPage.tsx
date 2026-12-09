import { useState } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, Stack, TextField, Typography } from '@mui/material'

import { AppShell } from '../../../components/AppShell'
import { PageHeader } from '../../../components/PageLayout'
import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatPenceExact } from '../../../lib/format'
import { tokens } from '../../../theme'
import { Section } from '../components/BusinessPageFrame'
import { useApplyReferral, useJoinPartner, usePartner, useReferral } from '../hooks'

function PartnerProgramme() {
  const { data: partner, isPending } = usePartner()
  const join = useJoinPartner()
  const [firmName, setFirmName] = useState('')
  if (isPending) return <CircularProgress aria-label="Loading partner details" />
  if (!partner) {
    return (
      <Section title="Become an accountant partner">
        <Stack component="form" spacing={1.5} onSubmit={(event) => { event.preventDefault(); join.mutate(firmName.trim()) }}>
          <Typography sx={{ color: tokens.body, fontSize: 14 }}>
            Accountants and bookkeepers earn 20% of each referred client’s plan price every month, or work inside each client’s workspace once invited.
          </Typography>
          {join.isError && <Alert severity="error">{getErrorMessage(join.error)}</Alert>}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField size="small" required label="Firm name" value={firmName} onChange={(event) => setFirmName(event.target.value)} sx={{ flex: 1 }} slotProps={{ htmlInput: { maxLength: 150 } }} />
            <Button type="submit" variant="contained" disabled={join.isPending}>Get a referral code</Button>
          </Stack>
        </Stack>
      </Section>
    )
  }
  return (
    <Section title={partner.firmName}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
          <Box>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>Your referral code</Typography>
            <Typography sx={{ fontSize: 26, fontWeight: 800, letterSpacing: '0.06em' }}>{partner.code}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>Commission this month ({partner.commissionPercent}%)</Typography>
            <Typography sx={{ fontSize: 26, fontWeight: 800 }}>{formatPenceExact(partner.monthlyCommissionPence)}</Typography>
          </Box>
        </Stack>
        <Typography sx={{ fontSize: 13, color: tokens.muted }}>
          Clients enter the code when they register or under Accountant partners. Ask them to invite you to their workspace to review documents with them. Commission is calculated only; payouts are not set up yet.
        </Typography>
        {partner.clients.length === 0 && <Typography sx={{ color: tokens.muted }}>No referred clients yet.</Typography>}
        {partner.clients.map((client) => (
          <Stack key={`${client.name}-${client.joinedAt}`} direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { sm: 'center' }, py: 1, borderTop: `1px solid ${tokens.border}` }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>{client.name}</Typography>
              <Typography sx={{ fontSize: 12, color: tokens.muted }}>Referred {formatDate(client.joinedAt)} · {client.plan ?? 'no paid plan yet'}</Typography>
            </Box>
            {client.hasWorkspaceAccess && <Chip size="small" label="Workspace access" />}
            <Typography sx={{ fontWeight: 600, width: 120, textAlign: 'right' }}>{formatPenceExact(client.commissionPence)}/mo</Typography>
          </Stack>
        ))}
      </Stack>
    </Section>
  )
}

function ReferralCode() {
  const { data: referral, isPending } = useReferral()
  const apply = useApplyReferral()
  const [code, setCode] = useState('')
  if (isPending) return null
  return (
    <Section title="Referred by an accountant?">
      {referral ? (
        <Typography>Referred by <strong>{referral.firmName}</strong> on {formatDate(referral.appliedAt)}.</Typography>
      ) : (
        <Stack component="form" spacing={1.5} onSubmit={(event) => { event.preventDefault(); apply.mutate(code.trim()) }}>
          {apply.isError && <Alert severity="error">{getErrorMessage(apply.error)}</Alert>}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField size="small" required label="Referral code" placeholder="FOX-…" value={code} onChange={(event) => setCode(event.target.value)} slotProps={{ htmlInput: { maxLength: 20 } }} />
            <Button type="submit" variant="outlined" disabled={apply.isPending}>Apply code</Button>
          </Stack>
        </Stack>
      )}
    </Section>
  )
}

export function PartnersPage() {
  return (
    <AppShell>
      <PageHeader title="Accountant partners" subtitle="One partner can introduce many clients. Partners earn a recurring commission or work alongside clients in their workspaces." />
      <Stack spacing={3}>
        <PartnerProgramme />
        <ReferralCode />
      </Stack>
    </AppShell>
  )
}
