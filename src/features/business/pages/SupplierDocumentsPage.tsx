import { useRef, useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogContent, DialogTitle, Link, MenuItem, Stack, TextField, Typography,
} from '@mui/material'
import { Upload } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatDate, formatPenceExact } from '../../../lib/format'
import { tokens } from '../../../theme'
import { QueryError } from '../../landlord/components/LandlordPageFrame'
import { DOC_TYPE_LABELS, EMPTY_DOCUMENT, type DocType, type DocumentFilters, type Workspace } from '../api'
import { BusinessPageFrame, Section } from '../components/BusinessPageFrame'
import { DocumentForm } from '../components/DocumentForm'
import { useAddManual, useDocuments, useLoadSamples, useSettings, useUpload } from '../hooks'
import { can } from '../roles'

const pence = (value: string) => (value.trim() ? Math.round(Number(value) * 100) : undefined)

function UploadPanel({ workspace }: { workspace: Workspace }) {
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [docType, setDocType] = useState<DocType | ''>('')
  const [manual, setManual] = useState(false)
  const upload = useUpload()
  const addManual = useAddManual()
  const samples = useLoadSamples()
  const settings = useSettings()
  const blocked = settings.data && !settings.data.dpaAcceptedAt
  if (!can(workspace, 'reviewer')) return null

  return (
    <Section title="Add documents">
      <Stack spacing={1.5}>
        {blocked && (
          <Alert severity="warning">
            Uploads open once a workspace admin accepts the <Link component={RouterLink} to="/business/settings#data-processing">data processing agreement</Link>.
          </Alert>
        )}
        {upload.isError && <Alert severity="error">{getErrorMessage(upload.error)}</Alert>}
        {samples.isError && <Alert severity="error">{getErrorMessage(samples.error)}</Alert>}
        {upload.isSuccess && (
          <Alert severity="success">
            {upload.data.length} document{upload.data.length === 1 ? '' : 's'} read. Check the extracted fields before relying on the results.
          </Alert>
        )}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
          <TextField select size="small" label="Document type" value={docType} onChange={(event) => setDocType(event.target.value as DocType | '')} sx={{ minWidth: 200 }} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
            <MenuItem value="">Detect automatically</MenuItem>
            {Object.entries(DOC_TYPE_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
          </TextField>
          <Button variant="contained" startIcon={upload.isPending ? <CircularProgress size={16} color="inherit" /> : <Upload size={18} />} disabled={!!blocked || upload.isPending} onClick={() => input.current?.click()}>
            {upload.isPending ? 'Reading…' : 'Upload PDF, JPG or PNG'}
          </Button>
          <Button variant="outlined" onClick={() => setManual(true)}>Enter by hand</Button>
          <Button color="inherit" disabled={samples.isPending} onClick={() => samples.mutate()}>Load sample set</Button>
          <input
            ref={input}
            hidden
            multiple
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? [])
              if (files.length) upload.mutate({ files, docType }, { onSuccess: (docs) => docs.length === 1 && navigate(`/business/documents/${docs[0].id}`) })
              event.target.value = ''
            }}
          />
        </Stack>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>
          Up to 20 files, 10 MB each. Digital PDFs are read automatically (mock extraction in this prototype); photos and scans are entered at the review step.
        </Typography>
      </Stack>
      <Dialog open={manual} onClose={addManual.isPending ? undefined : () => setManual(false)} fullWidth maxWidth="md">
        <DialogTitle>Enter a document by hand</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <DocumentForm
              initial={EMPTY_DOCUMENT}
              submitLabel="Save and check"
              pending={addManual.isPending}
              error={addManual.error}
              onCancel={() => setManual(false)}
              onSubmit={(fields) => addManual.mutate(fields, { onSuccess: () => setManual(false) })}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </Section>
  )
}

function Catalogue() {
  const [params] = useSearchParams()
  const initialStatus = params.get('status') === 'needs_review' ? 'needs_review' : ''
  const [draft, setDraft] = useState({ q: '', docType: '' as DocType | '', status: initialStatus as DocumentFilters['status'], from: '', to: '', min: '', max: '' })
  const [filters, setFilters] = useState<DocumentFilters>({ status: initialStatus })
  const { data, isPending, error } = useDocuments(filters)
  const set = (patch: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...patch }))
  const apply = (event: FormEvent) => {
    event.preventDefault()
    setFilters({ q: draft.q.trim() || undefined, doc_type: draft.docType, status: draft.status, date_from: draft.from || undefined, date_to: draft.to || undefined, min_total: pence(draft.min), max_total: pence(draft.max) })
  }

  return (
    <Section title="Catalogue">
      <Box component="form" onSubmit={apply} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '2fr repeat(6, 1fr) auto' }, gap: 1.25, mb: 2 }}>
        <TextField size="small" label="Supplier, number or file" value={draft.q} onChange={(event) => set({ q: event.target.value })} slotProps={{ htmlInput: { maxLength: 100 } }} />
        <TextField select size="small" label="Type" value={draft.docType} onChange={(event) => set({ docType: event.target.value as DocType | '' })} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
          <MenuItem value="">All</MenuItem>
          {Object.entries(DOC_TYPE_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
        </TextField>
        <TextField select size="small" label="Status" value={draft.status} onChange={(event) => set({ status: event.target.value as DocumentFilters['status'] })} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
          <MenuItem value="">All</MenuItem>
          <MenuItem value="needs_review">Needs review</MenuItem>
          <MenuItem value="confirmed">Confirmed</MenuItem>
        </TextField>
        <TextField size="small" type="date" label="From" value={draft.from} onChange={(event) => set({ from: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField size="small" type="date" label="To" value={draft.to} onChange={(event) => set({ to: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField size="small" label="Min £" value={draft.min} onChange={(event) => set({ min: event.target.value })} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
        <TextField size="small" label="Max £" value={draft.max} onChange={(event) => set({ max: event.target.value })} slotProps={{ htmlInput: { inputMode: 'decimal' } }} />
        <Button type="submit" variant="outlined" sx={{ minHeight: 40, py: 0 }}>Search</Button>
      </Box>
      {isPending && <CircularProgress aria-label="Loading documents" />}
      {error && <QueryError error={error} />}
      {data?.length === 0 && <Typography sx={{ color: tokens.muted }}>No documents match.</Typography>}
      <Stack divider={<Box sx={{ borderBottom: `1px solid ${tokens.border}` }} />}>
        {data?.map((doc) => (
          <Stack
            key={doc.id}
            component={RouterLink}
            to={`/business/documents/${doc.id}`}
            direction={{ xs: 'column', md: 'row' }}
            sx={{ py: 1.25, px: 1, gap: 1, alignItems: { md: 'center' }, color: 'inherit', textDecoration: 'none', borderRadius: 1, '&:hover': { bgcolor: tokens.cream } }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 14 }} noWrap>
                {doc.supplierName ?? 'Supplier not read'} · {DOC_TYPE_LABELS[doc.docType]} {doc.reference ?? ''}
              </Typography>
              <Typography sx={{ fontSize: 12, color: tokens.muted }} noWrap>
                {doc.issueDate ? formatDate(doc.issueDate) : `Added ${formatDate(doc.uploadedAt)}`}
                {doc.relatedReference ? ` · ref ${doc.relatedReference}` : ''}
                {doc.fileName ? ` · ${doc.fileName}` : doc.source === 'sample' ? ' · sample' : doc.source === 'manual' ? ' · entered by hand' : ''}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
              {doc.openExceptions > 0 && <Chip size="small" color="warning" label={`${doc.openExceptions} flag${doc.openExceptions === 1 ? '' : 's'}`} />}
              {doc.exportedAt && <Chip size="small" variant="outlined" label="Exported" />}
              <Chip size="small" color={doc.status === 'confirmed' ? 'success' : 'default'} label={doc.status === 'confirmed' ? 'Confirmed' : 'Needs review'} />
              <Typography sx={{ width: 110, textAlign: 'right', fontWeight: 600, fontSize: 14 }}>
                {doc.totalPence === null ? '—' : formatPenceExact(doc.totalPence)}
              </Typography>
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Section>
  )
}

export function SupplierDocumentsPage() {
  return (
    <BusinessPageFrame title="Supplier documents" subtitle="Every invoice, purchase order, credit note, delivery note and statement in one searchable place.">
      {(workspace) => (
        <Stack spacing={2.5}>
          <UploadPanel workspace={workspace} />
          <Catalogue />
        </Stack>
      )}
    </BusinessPageFrame>
  )
}
