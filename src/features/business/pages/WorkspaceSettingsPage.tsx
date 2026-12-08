import { useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import {
  Alert, Box, Button, Chip, CircularProgress, FormControlLabel, Link, MenuItem, Stack, Switch, TextField, Typography,
} from '@mui/material'
import { Download } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatDate } from '../../../lib/format'
import { tokens } from '../../../theme'
import { QueryError } from '../../landlord/components/LandlordPageFrame'
import { download, type CheckSettings, type MemberRole, type Workspace, type WorkspaceSettings } from '../api'
import { BusinessPageFrame, Section } from '../components/BusinessPageFrame'
import {
  useAcceptDpa, useAuditLog, useConnect, useDataProcessing, useDisconnect, useIntegrations, useInvite, useMembers,
  useRemoveMember, useRequestSupport, useSaveSettings, useSetMemberRole, useSettings, useSupport, useSync,
} from '../hooks'
import { can } from '../roles'

const CHECKS: [keyof CheckSettings, string, string][] = [
  ['checkDuplicates', 'Duplicates', 'Same invoice number, or same supplier and amount within the window below.'],
  ['checkPurchaseOrders', 'Purchase orders', 'Invoice lines, quantities and prices against the order.'],
  ['checkDeliveries', 'Deliveries', 'Invoiced quantities against delivery notes for the order.'],
  ['checkCreditNotes', 'Credit notes', 'Credits that should reduce an invoice, and credits for unknown invoices.'],
  ['checkStatements', 'Supplier statements', 'Statement lines missing from FylFox or with a different amount.'],
  ['checkArithmetic', 'Arithmetic', 'Line and document totals add up.'],
]

function ChecksForm({ settings, editable }: { settings: WorkspaceSettings; editable: boolean }) {
  const save = useSaveSettings()
  const [form, setForm] = useState({
    ...settings,
    tolerance: String(Number(settings.priceTolerancePercent)),
    threshold: settings.approvalThresholdPence === null ? '' : String(settings.approvalThresholdPence / 100),
  })
  const checksEditable = editable && settings.configurable
  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate({
      checkDuplicates: form.checkDuplicates, checkPurchaseOrders: form.checkPurchaseOrders, checkCreditNotes: form.checkCreditNotes,
      checkDeliveries: form.checkDeliveries, checkStatements: form.checkStatements, checkArithmetic: form.checkArithmetic,
      priceTolerancePercent: Number(form.tolerance) || 0, duplicateWindowDays: form.duplicateWindowDays,
      approvalThresholdPence: form.threshold.trim() ? Math.round(Number(form.threshold) * 100) : null,
      retentionMonths: form.retentionMonths,
    })
  }
  return (
    <Stack component="form" spacing={2} onSubmit={submit}>
      {!settings.configurable && <Alert severity="info">Configurable checks are part of Growth and Business. All checks run with standard settings.</Alert>}
      {save.isError && <Alert severity="error">{getErrorMessage(save.error)}</Alert>}
      {save.isSuccess && <Alert severity="success">Saved. Checks have been re-run.</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 1 }}>
        {CHECKS.map(([key, label, help]) => (
          <FormControlLabel
            key={key}
            disabled={!checksEditable}
            control={<Switch checked={Boolean(form[key])} onChange={(event) => setForm((current) => ({ ...current, [key]: event.target.checked }))} />}
            label={<Box><Typography sx={{ fontSize: 14, fontWeight: 600 }}>{label}</Typography><Typography sx={{ fontSize: 12, color: tokens.muted }}>{help}</Typography></Box>}
            sx={{ alignItems: 'flex-start', m: 0, '& .MuiSwitch-root': { mt: -0.5 } }}
          />
        ))}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
        <TextField label="Allowed price difference (%)" disabled={!checksEditable} value={form.tolerance} onChange={(event) => setForm((c) => ({ ...c, tolerance: event.target.value }))} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
        <TextField label="Duplicate window (days)" type="number" disabled={!checksEditable} value={form.duplicateWindowDays} onChange={(event) => setForm((c) => ({ ...c, duplicateWindowDays: Number(event.target.value) }))} slotProps={{ htmlInput: { min: 0, max: 365 } }} />
        <TextField label="Sign-off limit (£, optional)" disabled={!checksEditable} value={form.threshold} onChange={(event) => setForm((c) => ({ ...c, threshold: event.target.value }))} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
        <TextField select label="Keep documents for" disabled={!editable} value={form.retentionMonths ?? ''} onChange={(event) => setForm((c) => ({ ...c, retentionMonths: event.target.value === '' ? null : Number(event.target.value) }))} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
          <MenuItem value="">Plan maximum ({settings.maxRetentionMonths} months)</MenuItem>
          {[3, 6, 12, 24, 36, 72].filter((months) => months < settings.maxRetentionMonths).map((months) => <MenuItem key={months} value={months}>{months} months</MenuItem>)}
        </TextField>
      </Box>
      <Typography sx={{ fontSize: 12, color: tokens.muted }}>Shortening retention deletes older documents and their original files straight away.</Typography>
      {editable && <Button type="submit" variant="contained" disabled={save.isPending} sx={{ alignSelf: 'flex-start' }}>{save.isPending ? 'Saving…' : 'Save settings'}</Button>}
    </Stack>
  )
}

function DataProcessingSection({ workspace }: { workspace: Workspace }) {
  const { data, isPending, error } = useDataProcessing()
  const accept = useAcceptDpa()
  return (
    <Box id="data-processing" sx={{ scrollMarginTop: 80 }}>
      <Section title="Data processing (UK GDPR)">
        {isPending && <CircularProgress size={24} aria-label="Loading data processing" />}
        {error && <QueryError error={error} />}
        {data && (
          <Stack spacing={1.5}>
            {data.acceptedAt ? (
              <Alert severity="success">Agreement accepted{data.acceptedByName ? ` by ${data.acceptedByName}` : ''} on {formatDate(data.acceptedAt)}.</Alert>
            ) : (
              <Alert severity="warning" action={can(workspace, 'admin') ? <Button color="inherit" size="small" disabled={accept.isPending} onClick={() => accept.mutate()}>Accept</Button> : undefined}>
                Supplier documents contain personal and commercially sensitive data. FylFox acts as your processor: an admin must accept the data processing agreement before uploads.
              </Alert>
            )}
            {accept.isError && <Alert severity="error">{getErrorMessage(accept.error)}</Alert>}
            <Typography sx={{ fontSize: 14 }}>
              Data region: <strong>{data.dataRegion}</strong> · documents kept for <strong>{data.retentionMonths} months</strong>. You keep your accounting records; FylFox is not a system of record.{' '}
              <Link component={RouterLink} to="/privacy">How we handle data</Link>
            </Typography>
            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>Sub-processors (draft, to confirm before launch)</Typography>
            {data.subProcessors.map((processor) => (
              <Box key={processor.name} sx={{ fontSize: 13 }}>
                <strong>{processor.name}</strong> — {processor.purpose}. <Typography component="span" sx={{ color: tokens.muted, fontSize: 13 }}>{processor.location}</Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Section>
    </Box>
  )
}

function TeamSection({ settings }: { settings: WorkspaceSettings }) {
  const { data, isPending, error } = useMembers(true)
  const invite = useInvite()
  const setRole = useSetMemberRole()
  const remove = useRemoveMember()
  const [email, setEmail] = useState('')
  const [role, setRoleDraft] = useState<MemberRole>('reviewer')
  const admin = settings.entitlements.adminControls
  return (
    <Section title="Team">
      <Stack spacing={1.5}>
        <Typography sx={{ fontSize: 13, color: tokens.muted }}>
          Unlimited team members. Invited people join when they sign in with this email (no email is sent in this prototype).
          {admin ? ' Admins manage settings and people; reviewers check documents; viewers can only look.' : ' Everyone joins as a reviewer; admin and viewer roles come with the Business plan.'}
        </Typography>
        {[invite, setRole, remove].map((mutation, index) => mutation.isError && <Alert key={index} severity="error">{getErrorMessage(mutation.error)}</Alert>)}
        <Stack component="form" direction={{ xs: 'column', sm: 'row' }} spacing={1.5} onSubmit={(event) => {
          event.preventDefault()
          invite.mutate({ email: email.trim(), role }, { onSuccess: () => setEmail('') })
        }}>
          <TextField size="small" type="email" required label="Email" value={email} onChange={(event) => setEmail(event.target.value)} sx={{ flex: 1 }} />
          <TextField select size="small" label="Role" value={role} disabled={!admin} onChange={(event) => setRoleDraft(event.target.value as MemberRole)} sx={{ minWidth: 140 }}>
            <MenuItem value="admin">Admin</MenuItem>
            <MenuItem value="reviewer">Reviewer</MenuItem>
            <MenuItem value="viewer">Viewer</MenuItem>
          </TextField>
          <Button type="submit" variant="outlined" disabled={invite.isPending}>Invite</Button>
        </Stack>
        {isPending && <CircularProgress size={24} aria-label="Loading team" />}
        {error && <QueryError error={error} />}
        {data?.map((member) => (
          <Stack key={member.id} direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { sm: 'center' }, py: 1, borderTop: `1px solid ${tokens.border}` }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>{member.fullName ?? member.email}</Typography>
              <Typography sx={{ fontSize: 12, color: tokens.muted }}>{member.email} · {member.joinedAt ? `joined ${formatDate(member.joinedAt)}` : 'invited, not joined yet'}</Typography>
            </Box>
            {admin ? (
              <TextField select size="small" value={member.role} onChange={(event) => setRole.mutate({ id: member.id, role: event.target.value as MemberRole })} sx={{ minWidth: 130 }}>
                <MenuItem value="admin">Admin</MenuItem>
                <MenuItem value="reviewer">Reviewer</MenuItem>
                <MenuItem value="viewer">Viewer</MenuItem>
              </TextField>
            ) : <Chip size="small" label={member.role} />}
            <Button size="small" color="inherit" disabled={remove.isPending} onClick={() => remove.mutate(member.id)}>Remove</Button>
          </Stack>
        ))}
      </Stack>
    </Section>
  )
}

function IntegrationsSection({ workspace, settings }: { workspace: Workspace; settings: WorkspaceSettings }) {
  const enabled = settings.entitlements.integrations
  const { data, error } = useIntegrations(enabled)
  const connect = useConnect()
  const disconnect = useDisconnect()
  const sync = useSync()
  return (
    <Section title="Accounting integrations">
      {!enabled ? (
        <Typography sx={{ color: tokens.muted, fontSize: 14 }}>Accounting integrations are part of Growth and Business.</Typography>
      ) : (
        <Stack spacing={1.5}>
          <Alert severity="info">Mock connections: nothing is sent to these services yet. Sync marks confirmed invoices and credit notes with nothing open or queried as exported.</Alert>
          {error && <QueryError error={error} />}
          {[connect, disconnect, sync].map((mutation, index) => mutation.isError && <Alert key={index} severity="error">{getErrorMessage(mutation.error)}</Alert>)}
          {sync.data && (
            <Alert severity="success">
              {sync.data.exported} exported. Waiting: {sync.data.waitingOnExceptions} with open or queried exceptions, {sync.data.waitingOnReview} needing review.
            </Alert>
          )}
          {data?.map((integration) => (
            <Stack key={integration.provider} direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1, alignItems: { sm: 'center' }, py: 1, borderTop: `1px solid ${tokens.border}` }}>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 600 }}>{integration.name}</Typography>
                <Typography sx={{ fontSize: 12, color: tokens.muted }}>
                  {integration.connected
                    ? `Connected ${formatDate(integration.connectedAt!)} · ${integration.exportedCount} exported${integration.lastSyncAt ? ` · last sync ${formatDate(integration.lastSyncAt)}` : ''}`
                    : 'Not connected'}
                </Typography>
              </Box>
              {integration.connected ? (
                <Stack direction="row" spacing={1}>
                  {can(workspace, 'reviewer') && <Button size="small" variant="contained" disabled={sync.isPending} onClick={() => sync.mutate(integration.provider)}>Sync now</Button>}
                  {can(workspace, 'admin') && <Button size="small" color="inherit" disabled={disconnect.isPending} onClick={() => disconnect.mutate(integration.provider)}>Disconnect</Button>}
                </Stack>
              ) : can(workspace, 'admin') && (
                <Button size="small" variant="outlined" disabled={connect.isPending} onClick={() => connect.mutate(integration.provider)}>Connect</Button>
              )}
            </Stack>
          ))}
        </Stack>
      )}
    </Section>
  )
}

function ReportsSection({ settings }: { settings: WorkspaceSettings }) {
  const [error, setError] = useState<unknown>(null)
  const get = (path: string, name: string) => {
    setError(null)
    download(path, name).catch(setError)
  }
  return (
    <Section title="Reports">
      <Stack spacing={1.5}>
        {!!error && <Alert severity="warning">{getErrorMessage(error)}</Alert>}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button variant="outlined" startIcon={<Download size={18} />} disabled={!settings.entitlements.exceptionReporting} onClick={() => get('/business/reports/exceptions.csv', 'exceptions.csv')}>
            Exception report (CSV)
          </Button>
          <Button variant="outlined" startIcon={<Download size={18} />} disabled={!settings.entitlements.advancedReporting} onClick={() => get('/business/reports/suppliers.csv', 'suppliers.csv')}>
            Supplier report (CSV)
          </Button>
        </Stack>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>Exception reporting comes with Growth; the supplier report with Business.</Typography>
      </Stack>
    </Section>
  )
}

function SupportSection({ settings }: { settings: WorkspaceSettings }) {
  const { data } = useSupport(true)
  const request = useRequestSupport()
  const [kind, setKind] = useState<'support' | 'onboarding'>('support')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const onboarding = settings.entitlements.onboardingAssistance
  return (
    <Section title={settings.entitlements.prioritySupport ? 'Priority support and onboarding' : 'Support'}>
      <Stack spacing={1.5}>
        <Typography sx={{ fontSize: 13, color: tokens.muted }}>
          {settings.entitlements.prioritySupport ? 'Business plan requests are answered first, within 4 working hours.' : 'We reply within 2 working days.'} Requests are stored only in this prototype.
        </Typography>
        {request.isError && <Alert severity="error">{getErrorMessage(request.error)}</Alert>}
        <Stack component="form" spacing={1.5} onSubmit={(event) => {
          event.preventDefault()
          request.mutate({ kind, subject: subject.trim(), message: message.trim() || null, preferredDate: kind === 'onboarding' ? preferredDate || null : null }, {
            onSuccess: () => { setSubject(''); setMessage(''); setPreferredDate('') },
          })
        }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField select size="small" label="Type" value={kind} onChange={(event) => setKind(event.target.value as 'support' | 'onboarding')} sx={{ minWidth: 200 }}>
              <MenuItem value="support">Support question</MenuItem>
              <MenuItem value="onboarding" disabled={!onboarding}>Onboarding session{onboarding ? '' : ' (Business plan)'}</MenuItem>
            </TextField>
            <TextField size="small" required label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} sx={{ flex: 1 }} slotProps={{ htmlInput: { maxLength: 200 } }} />
            {kind === 'onboarding' && <TextField size="small" type="date" label="Preferred date" value={preferredDate} onChange={(event) => setPreferredDate(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />}
          </Stack>
          <TextField size="small" multiline minRows={2} label="Details (optional)" value={message} onChange={(event) => setMessage(event.target.value)} slotProps={{ htmlInput: { maxLength: 4000 } }} />
          <Button type="submit" variant="outlined" disabled={request.isPending} sx={{ alignSelf: 'flex-start' }}>Send request</Button>
        </Stack>
        {data?.map((item) => (
          <Box key={item.id} sx={{ py: 1, borderTop: `1px solid ${tokens.border}` }}>
            <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{item.subject}</Typography>
            <Typography sx={{ fontSize: 12, color: tokens.muted }}>
              {item.kind === 'onboarding' ? 'Onboarding' : 'Support'} · {item.priority} · {formatDate(item.createdAt)}{item.preferredDate ? ` · preferred ${formatDate(item.preferredDate)}` : ''} · {item.responseTarget}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Section>
  )
}

function AuditSection({ settings }: { settings: WorkspaceSettings }) {
  const enabled = settings.entitlements.adminControls
  const { data, error } = useAuditLog(enabled)
  return (
    <Section title="Audit log">
      {!enabled ? (
        <Typography sx={{ color: tokens.muted, fontSize: 14 }}>The audit log is part of the Business plan's admin controls.</Typography>
      ) : (
        <Stack spacing={0.75} sx={{ maxHeight: 360, overflow: 'auto' }}>
          {error && <QueryError error={error} />}
          {data?.length === 0 && <Typography sx={{ color: tokens.muted }}>No activity yet.</Typography>}
          {data?.map((event, index) => (
            <Typography key={index} sx={{ fontSize: 13 }}>
              <Typography component="span" sx={{ color: tokens.muted, fontSize: 13 }}>{new Date(event.createdAt).toLocaleString('en-GB')}</Typography>{' '}
              <strong>{event.actorName ?? 'System'}</strong> · {event.action.replaceAll('_', ' ')}{event.detail ? ` — ${event.detail}` : ''}
            </Typography>
          ))}
        </Stack>
      )}
    </Section>
  )
}

function SettingsBody({ workspace }: { workspace: Workspace }) {
  const { data, isPending, error } = useSettings()
  if (isPending) return <CircularProgress aria-label="Loading settings" />
  if (error) return <QueryError error={error} />
  const admin = can(workspace, 'admin')
  return (
    <Stack spacing={2.5}>
      <Typography sx={{ color: tokens.muted }}>Plan: <strong>{data.planName}</strong> · your role: <strong>{workspace.role}</strong></Typography>
      <Section title="Checks and retention">
        <ChecksForm key={JSON.stringify(data)} settings={data} editable={admin} />
      </Section>
      <DataProcessingSection workspace={workspace} />
      <IntegrationsSection workspace={workspace} settings={data} />
      <ReportsSection settings={data} />
      {admin && <TeamSection settings={data} />}
      {admin && <SupportSection settings={data} />}
      {admin && <AuditSection settings={data} />}
    </Stack>
  )
}

export function WorkspaceSettingsPage() {
  return (
    <BusinessPageFrame title="Workspace settings" subtitle="Checks, retention, data processing, team, integrations and support.">
      {(workspace) => <SettingsBody workspace={workspace} />}
    </BusinessPageFrame>
  )
}
