import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'

import { Panel, StatCard, StatRow } from '../../../components/PageLayout'
import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatPenceExact } from '../../../lib/format'
import { tokens } from '../../../theme'
import { QueryError } from '../../landlord/components/LandlordPageFrame'
import { DOC_TYPE_LABELS, type Dashboard, type SupplierException, type Workspace } from '../api'
import { BusinessPageFrame } from '../components/BusinessPageFrame'
import { UsageMeter } from '../components/UsageMeter'
import { useDashboard, useLoadSamples, useSettings } from '../hooks'
import { can } from '../roles'

const SEVERITY_COLOUR = { high: '#DC2626', medium: tokens.orangeBright, low: '#A8A29E' } as const

function ExceptionRow({ exception }: { exception: SupplierException }) {
  return (
    <Stack
      component={RouterLink}
      to={`/business/documents/${exception.documentId}`}
      direction="row"
      spacing={1.5}
      sx={{ alignItems: 'center', py: 1.25, px: 1, mx: -1, borderRadius: '8px', color: 'inherit', textDecoration: 'none', '&:hover': { bgcolor: '#F5F5F4' } }}
    >
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: SEVERITY_COLOUR[exception.severity] }} aria-label={`${exception.severity} severity`} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>{exception.title}</Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }} noWrap>
          {exception.supplierName ?? 'Unknown supplier'} · {DOC_TYPE_LABELS[exception.docType]} {exception.documentReference ?? ''}
        </Typography>
      </Box>
      {exception.amountPence !== null && <Typography sx={{ fontSize: 14, fontWeight: 600, flexShrink: 0 }}>{formatPenceExact(exception.amountPence)}</Typography>}
    </Stack>
  )
}

function Volumes({ volumes }: { volumes: Dashboard['volumes'] }) {
  const max = Math.max(1, ...volumes.map((month) => month.documents))
  return (
    <Stack spacing={1.25}>
      {volumes.map((month) => (
        <Stack key={month.month} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Typography sx={{ width: 64, fontSize: 13, color: tokens.muted }}>{formatDate(`${month.month}-01`).replace(/^1 /, '')}</Typography>
          <Box sx={{ flex: 1, height: 8, bgcolor: '#F5F5F4', borderRadius: 4 }}>
            <Box sx={{ width: `${(month.documents / max) * 100}%`, height: '100%', bgcolor: tokens.orangeBright, borderRadius: 4 }} />
          </Box>
          <Typography sx={{ width: 44, fontSize: 13, textAlign: 'right' }}>{month.documents}</Typography>
        </Stack>
      ))}
    </Stack>
  )
}

function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', py: 1, borderTop: `1px solid ${tokens.border}`, gap: 2 }}>
      <Typography sx={{ fontSize: 14, color: tokens.body }}>{label}</Typography>
      <Typography sx={{ fontSize: 14, fontWeight: 650 }}>{value}</Typography>
    </Stack>
  )
}

function DashboardBody({ workspace }: { workspace: Workspace }) {
  const { data, isPending, error } = useDashboard()
  const settings = useSettings()
  const samples = useLoadSamples()
  if (isPending) return <CircularProgress aria-label="Loading dashboard" />
  if (error) return <QueryError error={error} />
  const empty = data.suppliers.length === 0
  const metrics = data.metrics
  const percent = (rate: number | null) => (rate === null ? '—' : `${Math.round(rate * 100)}%`)
  return (
    <Stack spacing={3}>
      {settings.data && !settings.data.dpaAcceptedAt && (
        <Alert severity="warning" action={can(workspace, 'admin') ? <Button component={RouterLink} to="/business/settings#data-processing" color="inherit" size="small">Review</Button> : undefined}>
          {can(workspace, 'admin')
            ? 'Accept the data processing agreement before uploading supplier documents.'
            : 'A workspace admin needs to accept the data processing agreement before documents can be uploaded.'}
        </Alert>
      )}
      {empty && (
        <Alert severity="info" action={can(workspace, 'reviewer') ? (
          <Button color="inherit" size="small" disabled={samples.isPending} onClick={() => samples.mutate()}>Load sample documents</Button>
        ) : undefined}>
          No documents yet. Upload invoices, purchase orders and credit notes, or load a sample set to see how the checks work.
        </Alert>
      )}
      {samples.isError && <Alert severity="error">{getErrorMessage(samples.error)}</Alert>}

      <StatRow>
        <StatCard label="Processed this month" value={data.processedThisMonth} hint={`of ${data.usage.allowance} included`} to="/business/documents" />
        <StatCard label="Awaiting review" value={data.awaitingReview} to="/business/documents?status=needs_review" tone={data.awaitingReview ? 'warning' : 'default'} />
        <StatCard label="Open exceptions" value={data.openExceptions} to="/business/exceptions" tone={data.openExceptions ? 'warning' : 'default'} />
        <StatCard label="Exported to accounts" value={data.exported} />
      </StatRow>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3, alignItems: 'start' }}>
        <Panel title="Needs attention" action={<Button component={RouterLink} to="/business/exceptions" size="small">All exceptions</Button>}>
          {data.recentExceptions.length === 0
            ? <Typography sx={{ color: tokens.muted, fontSize: 14 }}>Nothing waiting for review.</Typography>
            : data.recentExceptions.map((exception) => <ExceptionRow key={exception.id} exception={exception} />)}
        </Panel>
        <Stack spacing={3}>
          <Panel title="Plan usage" action={<Button component={RouterLink} to="/plans" size="small">Manage</Button>}>
            <UsageMeter usage={data.usage} />
          </Panel>
          <Panel title="Pilot measures">
            <Box sx={{ mt: -1 }}>
              <KeyValue label="Corrections per document" value={metrics.correctionsPerDocument?.toFixed(2) ?? '—'} />
              <KeyValue label="Alerts rated useful" value={percent(metrics.usefulAlertRate)} />
              <KeyValue label="Median time to decision" value={metrics.medianHoursToDecision === null ? '—' : `${metrics.medianHoursToDecision} h`} />
              <KeyValue label="Cost per document" value={metrics.processingCostPerDocumentPence === null ? '—' : `${metrics.processingCostPerDocumentPence.toFixed(1)}p`} />
            </Box>
          </Panel>
        </Stack>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3, alignItems: 'start' }}>
        <Panel title="Documents per month">
          <Volumes volumes={data.volumes} />
        </Panel>
        <Panel title="Top suppliers (12 months)">
          {data.suppliers.length === 0 && <Typography sx={{ color: tokens.muted, fontSize: 14 }}>No suppliers yet.</Typography>}
          {data.suppliers.map((supplier) => {
            const repeats = data.recurringMismatches?.filter((row) => row.supplier === supplier.supplier) ?? []
            return (
              <Stack key={supplier.supplier} direction="row" sx={{ justifyContent: 'space-between', gap: 2, py: 1, borderTop: `1px solid ${tokens.border}`, '&:first-of-type': { borderTop: 0, pt: 0 } }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>{supplier.supplier}</Typography>
                  <Typography sx={{ fontSize: 12, color: repeats.length ? tokens.orangeDark : tokens.muted }}>
                    {supplier.documents} documents{supplier.openExceptions ? ` · ${supplier.openExceptions} open` : ''}
                    {repeats.map((row) => ` · ${row.title.toLowerCase()} ×${row.count}`).join('')}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: 14, flexShrink: 0 }}>{formatPenceExact(supplier.invoicedPence)}</Typography>
              </Stack>
            )
          })}
          {data.recurringMismatches === null && (
            <Typography sx={{ color: tokens.muted, fontSize: 12, mt: 1 }}>Repeat mismatch tracking comes with Growth and Business.</Typography>
          )}
        </Panel>
      </Box>
    </Stack>
  )
}

export function BusinessDashboardPage() {
  return (
    <BusinessPageFrame
      title="Dashboard"
      subtitle="Supplier documents read, matched and checked before anyone presses pay."
      action={<Button component={RouterLink} to="/business/documents" variant="contained">Upload documents</Button>}
    >
      {(workspace) => <DashboardBody workspace={workspace} />}
    </BusinessPageFrame>
  )
}
