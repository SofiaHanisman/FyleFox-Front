import { useRef, useState, type DragEvent } from 'react'
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material'
import { ChevronDown, FileUp, ScanLine } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatDate } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { Project } from '../api'
import { useProjectActions } from '../hooks'
import { SectionCard } from './SectionCard'
import { InvoicePriceComparison } from './InvoicePriceComparison'

const invoiceMoney = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })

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
        Upload your invoice for review against the saved quote and agreed changes.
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
          p: 3,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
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
              <Typography sx={{ fontSize: 12, color: tokens.muted }}>{formatDate(review.createdAt)} · {review.analysis.findings.length} {review.analysis.findings.length === 1 ? 'issue' : 'issues'} to review</Typography>
            </Stack>
          </AccordionSummary>
          <AccordionDetails sx={{ px: 0 }}>
            <Stack spacing={1.5}>
              <Box sx={{ borderBlock: '1px solid #FECACA', bgcolor: '#FEF2F2', py: 2, px: 1.5 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#991B1B' }}>Amount to pay</Typography>
                <Typography aria-label="Amount to pay" sx={{ fontSize: review.analysis.currency === 'GBP' && review.analysis.amount_due_pence !== null ? { xs: 34, sm: 44 } : 20, fontWeight: 800, color: '#B91C1C', lineHeight: 1.2, letterSpacing: 0, overflowWrap: 'anywhere', mt: 0.5 }}>
                  {review.analysis.currency !== 'GBP' ? 'Currency unconfirmed' : review.analysis.amount_due_pence === null ? 'Not stated' : invoiceMoney.format(review.analysis.amount_due_pence / 100)}
                </Typography>
                {review.analysis.due_on && <Typography sx={{ fontSize: 12, color: '#991B1B', mt: 0.75 }}>Due {formatDate(review.analysis.due_on)}</Typography>}
              </Box>
              {review.analysis.currency === 'GBP' && <Typography sx={{ fontSize: 13, color: tokens.muted }}>
                Full invoice total: {review.analysis.total_pence === null ? 'Not stated' : invoiceMoney.format(review.analysis.total_pence / 100)}
              </Typography>}
              <Typography sx={{ fontSize: 14 }}>{review.analysis.summary}</Typography>
              <InvoicePriceComparison projectId={project.id} review={review} />
              {review.analysis.findings.map((finding, index) => (
                <Alert severity="warning" key={index}>
                  <strong>{finding.title}</strong><br />{finding.detail}
                  <Typography sx={{ fontSize: 12, mt: 0.5 }}>Evidence: {finding.evidence}</Typography>
                </Alert>
              ))}
              {review.analysis.line_items.map((line, index) => (
                <Stack key={index} direction="row" spacing={2} sx={{ justifyContent: 'space-between', fontSize: 14 }}>
                  <Typography sx={{ fontSize: 14, overflowWrap: 'anywhere' }}>{line.description}</Typography>
                  <Typography sx={{ fontSize: 14, whiteSpace: 'nowrap' }}>{line.total_pence === null || review.analysis.currency !== 'GBP' ? 'Not confirmed' : invoiceMoney.format(line.total_pence / 100)}</Typography>
                </Stack>
              ))}
              <Alert severity="info">AI findings need human review and can miss errors. Check the original before paying. Original uploads are not retained.</Alert>
            </Stack>
          </AccordionDetails>
        </Accordion>
      ))}
    </SectionCard>
  )
}
