import { useRef, useState, type DragEvent } from 'react'
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { ChevronDown, FileUp, ScanLine } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatDate } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { Project } from '../api'
import { useProjectActions } from '../hooks'
import { SectionCard } from './SectionCard'
import { InvoiceReviewDetails } from './InvoiceReviewDetails'

function reviewHeadline(review: Project['invoices'][number]): string {
  const query = review.analysis.comparison?.rows.filter((row) => row.status === 'over' || row.status === 'not_agreed').length ?? 0
  const misread = review.analysis.read_check?.status === 'inconsistent'
  const parts = [query ? `${query} ${query === 1 ? 'charge' : 'charges'} to query` : '',
    review.analysis.findings.length ? `${review.analysis.findings.length} ${review.analysis.findings.length === 1 ? 'issue' : 'issues'}` : '',
    misread ? 'check amounts' : '']
  return parts.filter(Boolean).join(' · ') || 'Nothing flagged'
}

export function InvoiceCheckCard({ project }: { project: Project }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [validationError, setValidationError] = useState('')
  const { invoice } = useProjectActions(project.id)

  const selectFile = (selected: File | undefined) => {
    if (invoice.isPending || !selected) return
    invoice.reset()
    setValidationError('')
    setFile(null)
    if (!/\.(pdf|jpe?g|png|webp|gif|eml)$/i.test(selected.name)) {
      setValidationError('Choose a PDF, JPEG, PNG, WebP, GIF or .eml file.')
    } else if (!selected.size || selected.size > 14 * 1024 * 1024) {
      setValidationError('Choose a non-empty invoice of 14 MB or smaller.')
    } else if (/\.(jpe?g|png|webp|gif)$/i.test(selected.name) && selected.size > 5 * 1024 * 1024) {
      setValidationError('Photos must be 5 MB or smaller.')
    } else {
      setFile(selected)
    }
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    selectFile(event.dataTransfer.files[0])
  }

  return (
    <SectionCard eyebrow="Check before you pay" title="Got the final invoice?" highlight>
      <Typography sx={{ fontSize: 14, lineHeight: 1.5, color: tokens.body }}>
        Upload your invoice to compare it line by line with your final quote: the accepted quote plus agreed changes.
      </Typography>

      <Box
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        sx={{
          border: `2px dashed ${dragging ? tokens.orange : tokens.orangeBright}`,
          bgcolor: dragging ? tokens.orangeSoft : tokens.cream,
          borderRadius: '12px',
          p: project.invoices.length ? 1.5 : 3,
          textAlign: 'center',
          display: 'flex',
          flexDirection: project.invoices.length ? 'row' : 'column',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1.5,
          transition: 'background-color .15s',
        }}
      >
        <Typography sx={{ fontSize: 14, color: tokens.body }}>Drop invoice here · photo · PDF · email</Typography>
        <Button variant="contained" startIcon={<FileUp size={18} />} disabled={invoice.isPending} onClick={() => inputRef.current?.click()}>
          Choose a file
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.eml"
          disabled={invoice.isPending}
          hidden
          onChange={(event) => {
            selectFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </Box>

      {validationError && <Alert severity="error">{validationError}</Alert>}
      {invoice.isError && <Alert severity="error">{getErrorMessage(invoice.error, 'The invoice review failed.')}</Alert>}
      {file && (
        <Stack spacing={1.5}>
          <Typography sx={{ fontSize: 14, overflowWrap: 'anywhere' }}>{file.name}</Typography>
          <Button variant="contained" startIcon={invoice.isPending ? <CircularProgress size={18} color="inherit" /> : <ScanLine size={18} />}
            disabled={invoice.isPending} onClick={() => invoice.mutate(file, { onSuccess: () => setFile(null) })}>
            {invoice.isPending ? 'Reviewing invoice...' : 'Submit for AI review'}
          </Button>
        </Stack>
      )}
      {project.invoices.map((review) => (
        <Accordion key={review.id} defaultExpanded={review.id === project.invoices[0]?.id} disableGutters elevation={0} sx={{ borderTop: `1px solid ${tokens.border}`, '&:before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ChevronDown size={18} />}>
            <Stack sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 14, fontWeight: 700, overflowWrap: 'anywhere' }}>{review.fileName}</Typography>
              <Typography sx={{ fontSize: 12, color: tokens.muted }}>{formatDate(review.createdAt)} · {reviewHeadline(review)}</Typography>
            </Stack>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0 }}>
            <InvoiceReviewDetails project={project} review={review} />
          </AccordionDetails>
        </Accordion>
      ))}
    </SectionCard>
  )
}
