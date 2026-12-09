import { useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router'
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material'
import { Download } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatDate } from '../../../lib/format'
import { tokens } from '../../../theme'
import { QueryError } from '../../landlord/components/LandlordPageFrame'
import { DOC_TYPE_LABELS, download, type Workspace } from '../api'
import { BusinessPageFrame, Section } from '../components/BusinessPageFrame'
import { DocumentForm } from '../components/DocumentForm'
import { ExceptionCard } from '../components/ExceptionCard'
import { useDeleteDocument, useDocument, useExceptions, useReview } from '../hooks'
import { can } from '../roles'

function Review({ id, workspace }: { id: string; workspace: Workspace }) {
  const navigate = useNavigate()
  const { data: doc, isPending, error } = useDocument(id)
  const exceptions = useExceptions({ documentId: id })
  const review = useReview()
  const remove = useDeleteDocument()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [downloadError, setDownloadError] = useState<unknown>(null)
  if (isPending) return <CircularProgress aria-label="Loading document" />
  if (error) return <QueryError error={error} />
  const reading = doc.status === 'needs_review' && doc.source === 'upload'

  return (
    <Stack spacing={2.5}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
        <Chip color={doc.status === 'confirmed' ? 'success' : 'warning'} label={doc.status === 'confirmed' ? 'Confirmed' : 'Needs review'} />
        {doc.exportedAt && <Chip variant="outlined" label={`Exported ${formatDate(doc.exportedAt)}`} />}
        <Typography sx={{ fontSize: 13, color: tokens.muted }}>
          {doc.source === 'sample' ? 'Sample document' : doc.source === 'manual' ? 'Entered by hand' : doc.fileName}
          {' · added '}{formatDate(doc.uploadedAt)} · kept until {formatDate(doc.retainUntil)}
          {doc.reviewedAt ? ` · ${doc.correctionsCount} correction${doc.correctionsCount === 1 ? '' : 's'} at review` : ''}
        </Typography>
        <Box sx={{ flex: 1 }} />
        {doc.hasFile && (
          <Button size="small" startIcon={<Download size={16} />} onClick={() => {
            setDownloadError(null)
            download(`/business/documents/${doc.id}/file`, doc.fileName ?? 'document').catch(setDownloadError)
          }}>
            Original file
          </Button>
        )}
        {can(workspace, 'admin') && <Button size="small" color="inherit" onClick={() => setConfirmDelete(true)}>Delete</Button>}
      </Stack>
      {!!downloadError && <Alert severity="error">{getErrorMessage(downloadError)}</Alert>}
      {reading && (
        <Alert severity="info">
          Fields were read automatically and need a person to check them. Amber notes mark anything missing or uncertain. Confirming re-runs every check.
        </Alert>
      )}
      {review.isSuccess && <Alert severity="success">Saved. Checks have been re-run.</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' }, gap: 2.5, alignItems: 'start' }}>
        <Section title="Extracted details">
          <DocumentForm
            key={`${doc.id}-${doc.reviewedAt}`}
            initial={doc}
            confidence={reading ? doc.confidence : undefined}
            readOnly={!can(workspace, 'reviewer')}
            submitLabel={doc.status === 'needs_review' ? 'Confirm and check' : 'Save changes'}
            pending={review.isPending}
            error={review.error}
            onSubmit={(fields) => review.mutate({ id: doc.id, fields })}
          />
        </Section>
        <Section title="Checks on this document">
          {exceptions.isPending && <CircularProgress size={24} aria-label="Loading checks" />}
          {exceptions.error && <QueryError error={exceptions.error} />}
          {exceptions.data?.length === 0 && <Typography sx={{ color: tokens.muted }}>No issues found by the checks.</Typography>}
          <Stack spacing={1.5}>
            {exceptions.data?.map((exception) => (
              <ExceptionCard key={exception.id} exception={exception} canDecide={can(workspace, 'reviewer')} showDocument={false} />
            ))}
          </Stack>
        </Section>
      </Box>
      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Delete this document?</DialogTitle>
        <DialogContent>
          {remove.isError && <Alert severity="error" sx={{ mb: 1 }}>{getErrorMessage(remove.error)}</Alert>}
          <Typography>The extracted details, original file and its exceptions are removed. This can't be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(false)} disabled={remove.isPending}>Cancel</Button>
          <Button color="error" variant="contained" disabled={remove.isPending} onClick={() => remove.mutate(doc.id, { onSuccess: () => navigate('/business/documents') })}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

export function DocumentReviewPage() {
  const { id = '' } = useParams()
  const { data: doc } = useDocument(id)
  return (
    <BusinessPageFrame
      title={doc ? `${DOC_TYPE_LABELS[doc.docType]} ${doc.reference ?? ''}`.trim() : 'Document'}
      subtitle={doc?.supplierName ?? undefined}
      action={<Button component={RouterLink} to="/business/documents" variant="outlined">All documents</Button>}
    >
      {(workspace) => <Review id={id} workspace={workspace} />}
    </BusinessPageFrame>
  )
}
