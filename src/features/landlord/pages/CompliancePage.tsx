import { useState, type FormEvent } from 'react'
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { Plus } from 'lucide-react'

import { formatDate } from '../../../lib/format'
import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { usePlan } from '../../plans/hooks'
import type { Certificate, CertType, RepairCategory, RepairReport, RepairStatus, RepairUrgency } from '../api'
import { LandlordPageFrame, QueryError } from '../components/LandlordPageFrame'
import { useCertificateActions, useCertificates, useLandlordOverview, useRepairActions, useRepairReports } from '../hooks'

const CERT_LABELS: Record<CertType, string> = { gas_safety: 'Gas safety', eicr: 'EICR', epc: 'EPC', smoke_co_alarms: 'Smoke & CO alarms', other: 'Other' }
const CATEGORY_LABELS: Record<RepairCategory, string> = { damp_mould: 'Damp & mould', leak: 'Leak', heating: 'Heating', electrical: 'Electrical', pests: 'Pests', other: 'Other' }
const URGENCY_LABELS: Record<RepairUrgency, string> = { emergency: 'Emergency (1 day)', urgent: 'Urgent (3 days)', routine: 'Routine (14 days)' }
const STATUS_LABELS: Record<RepairStatus, string> = { reported: 'Reported', acknowledged: 'Acknowledged', investigate: 'Investigating', repair: 'Repair arranged', closed: 'Closed' }
const CERT_STATUS: Record<Certificate['status'], { label: string; color: 'success' | 'warning' | 'error' | 'default' }> = {
  valid: { label: 'Valid', color: 'success' }, due_soon: { label: 'Due soon', color: 'warning' }, expired: { label: 'Expired', color: 'error' }, no_expiry: { label: 'No expiry set', color: 'default' },
}

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim() || null

function CertificateDialog({ onClose }: { onClose: () => void }) {
  const { data: overview } = useLandlordOverview()
  const { add } = useCertificateActions()
  const [certType, setCertType] = useState<CertType>('gas_safety')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    add.mutate({
      propertyId: String(form.get('propertyId')), certType, issuedOn: text(form, 'issuedOn'), expiresOn: text(form, 'expiresOn'),
      epcRating: certType === 'epc' ? text(form, 'epcRating') : null, engineerName: text(form, 'engineerName'), notes: text(form, 'notes'),
    }, { onSuccess: onClose })
  }
  return (
    <Dialog open onClose={add.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle>Add a certificate</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {add.isError && <Alert severity="error">{getErrorMessage(add.error)}</Alert>}
            <TextField select required label="Property" name="propertyId" defaultValue="">
              {overview?.properties.map((property) => <MenuItem key={property.id} value={property.id}>{property.address}</MenuItem>)}
            </TextField>
            <TextField select label="Certificate type" value={certType} onChange={(event) => setCertType(event.target.value as CertType)}>
              {Object.entries(CERT_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
            {certType === 'epc' && (
              <TextField select label="EPC rating" name="epcRating" defaultValue="">
                <MenuItem value="">Not set</MenuItem>
                {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((rating) => <MenuItem key={rating} value={rating}>{rating}</MenuItem>)}
              </TextField>
            )}
            <TextField label="Issued on" name="issuedOn" type="date" slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Expires on" name="expiresOn" type="date" slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Engineer or assessor" name="engineerName" slotProps={{ htmlInput: { maxLength: 200 } }} />
            <TextField label="Notes" name="notes" multiline minRows={2} slotProps={{ htmlInput: { maxLength: 2000 } }} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={add.isPending}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={add.isPending}>{add.isPending ? 'Saving...' : 'Save certificate'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

function CertificateVault() {
  const { data, isPending, error } = useCertificates()
  const { remove } = useCertificateActions()
  const [open, setOpen] = useState(false)
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
      {open && <CertificateDialog onClose={() => setOpen(false)} />}
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>Certificate vault</Typography>
        {data && <Button startIcon={<Plus size={18} />} variant="outlined" onClick={() => setOpen(true)}>Add certificate</Button>}
      </Stack>
      {isPending && <CircularProgress size={24} aria-label="Loading certificates" />}
      {error && <QueryError error={error} />}
      {remove.isError && <Alert severity="error" sx={{ mb: 1 }}>{getErrorMessage(remove.error)}</Alert>}
      {data?.length === 0 && <Typography sx={{ color: tokens.muted }}>No certificates recorded yet.</Typography>}
      <Stack divider={<Box sx={{ borderBottom: `1px solid ${tokens.border}` }} />}>
        {data?.map((certificate) => (
          <Stack key={certificate.id} direction={{ xs: 'column', sm: 'row' }} sx={{ py: 1.5, gap: 1, justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
                {CERT_LABELS[certificate.certType]}{certificate.epcRating ? ` · rating ${certificate.epcRating}` : ''} · {certificate.address}
              </Typography>
              <Typography sx={{ color: tokens.muted, fontSize: 12 }}>
                {certificate.expiresOn ? `Expires ${formatDate(certificate.expiresOn)}` : 'No expiry date'}{certificate.engineerName ? ` · ${certificate.engineerName}` : ''}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Chip size="small" color={CERT_STATUS[certificate.status].color} label={CERT_STATUS[certificate.status].label} />
              <Button size="small" color="inherit" disabled={remove.isPending} onClick={() => remove.mutate(certificate.id)}>Remove</Button>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Paper>
  )
}

function RepairDialog({ onClose }: { onClose: () => void }) {
  const { data: overview } = useLandlordOverview()
  const { add } = useRepairActions()
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    add.mutate({
      propertyId: String(form.get('propertyId')), category: String(form.get('category')) as RepairCategory,
      description: String(form.get('description')), urgency: String(form.get('urgency')) as RepairUrgency, accessPreference: text(form, 'accessPreference'),
    }, { onSuccess: onClose })
  }
  return (
    <Dialog open onClose={add.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle>Log a repair report</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {add.isError && <Alert severity="error">{getErrorMessage(add.error)}</Alert>}
            <TextField select required label="Property" name="propertyId" defaultValue="">
              {overview?.properties.map((property) => <MenuItem key={property.id} value={property.id}>{property.address}</MenuItem>)}
            </TextField>
            <TextField select label="Category" name="category" defaultValue="other">
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
            <TextField select label="Urgency" name="urgency" defaultValue="routine">
              {Object.entries(URGENCY_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
            </TextField>
            <TextField required label="What was reported?" name="description" multiline minRows={3} slotProps={{ htmlInput: { maxLength: 4000 } }} />
            <TextField label="Access preference" name="accessPreference" slotProps={{ htmlInput: { maxLength: 300 } }} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={add.isPending}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={add.isPending}>{add.isPending ? 'Saving...' : 'Log report'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

function RepairCard({ report }: { report: RepairReport }) {
  const { updateStatus } = useRepairActions()
  return (
    <Box sx={{ py: 1.75 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{report.reference} · {CATEGORY_LABELS[report.category]} · {report.address}</Typography>
          <Typography sx={{ fontSize: 13, color: tokens.body, mt: 0.25 }}>{report.description}</Typography>
          <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 0.5 }}>
            Reported {formatDate(report.reportedAt)}{report.respondBy ? ` · respond by ${formatDate(report.respondBy)}` : ''}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
          {report.overdue && <Chip size="small" color="error" label="Overdue" />}
          <TextField select size="small" label="Status" value={report.status} disabled={updateStatus.isPending}
            onChange={(event) => updateStatus.mutate({ id: report.id, status: event.target.value as RepairStatus, note: null })} sx={{ minWidth: 170 }}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
          </TextField>
        </Stack>
      </Stack>
      <Typography sx={{ fontSize: 11.5, color: tokens.muted, mt: 1 }}>
        Evidence trail: {report.events.map((event) => `${STATUS_LABELS[event.status]} ${formatDate(event.createdAt)}`).join(' → ')}
      </Typography>
    </Box>
  )
}

function RepairTimers() {
  const { data, isPending, error } = useRepairReports()
  const [open, setOpen] = useState(false)
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
      {open && <RepairDialog onClose={() => setOpen(false)} />}
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>Repair response timers <Chip size="small" label="Landlord Pro" sx={{ ml: 1 }} /></Typography>
        {data && <Button startIcon={<Plus size={18} />} variant="outlined" onClick={() => setOpen(true)}>Log repair report</Button>}
      </Stack>
      {isPending && <CircularProgress size={24} aria-label="Loading repair reports" />}
      {error && <QueryError error={error} />}
      {data?.length === 0 && <Typography sx={{ color: tokens.muted }}>No repair reports yet.</Typography>}
      <Stack divider={<Box sx={{ borderBottom: `1px solid ${tokens.border}` }} />}>{data?.map((report) => <RepairCard key={report.id} report={report} />)}</Stack>
    </Paper>
  )
}

function EpcPlanner() {
  const { data: certificates } = useCertificates()
  const below = certificates?.filter((certificate) => certificate.certType === 'epc' && certificate.epcRating && 'DEFG'.includes(certificate.epcRating)) ?? []
  const { data: plan } = usePlan()
  if (!plan?.entitlements.complianceHub) return null
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px' }}>
      <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750, mb: 1 }}>EPC C planner <Chip size="small" label="Landlord Pro" sx={{ ml: 1 }} /></Typography>
      {below.length === 0
        ? <Typography sx={{ color: tokens.muted }}>No recorded EPC below C. Add EPC certificates with a rating to see properties that need upgrades.</Typography>
        : below.map((certificate) => <Typography key={certificate.id} sx={{ fontSize: 14 }}>{certificate.address}: rated {certificate.epcRating}, below the C target.</Typography>)}
    </Paper>
  )
}

export function CompliancePage() {
  return (
    <LandlordPageFrame title="Compliance hub" subtitle="Certificates, repair response deadlines and EPC targets. This supports your record keeping and is not legal advice.">
      <CertificateVault />
      <RepairTimers />
      <EpcPlanner />
    </LandlordPageFrame>
  )
}
