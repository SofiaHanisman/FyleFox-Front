import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, Container, IconButton, Paper, Stack, Typography } from '@mui/material'
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CircleHelp,
  ClipboardCheck,
  Columns3,
  FileText,
  HandCoins,
  Image,
  Lock,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'

import { Logo } from '../features/auth/components/AuthLayout'
import { tokens } from '../theme'

const MAX_FILE_SIZE = 20 * 1024 * 1024

const steps = ['Drop in quotes', 'Free summary', 'Take action']

const cardShadow = '0 24px 60px rgba(89, 54, 25, 0.08)'

type SummaryCell = { text: string; strong?: string; flag?: boolean; muted?: boolean }

// Placeholder values until quote parsing is connected. Cycled per uploaded quote.
const SUMMARY_ROWS: { label: string; values: SummaryCell[] }[] = [
  { label: 'Quoted total', values: [{ text: '£[x]' }, { text: '£[x]' }, { text: '£[x]' }] },
  { label: 'UK price check', values: [{ text: 'Within typical range' }, { strong: 'Looks low', text: ' — items may be missing' }, { text: 'Within typical range' }] },
  { label: 'Removal & disposal', values: [{ text: 'Included' }, { text: 'Missing', flag: true }, { text: 'Included' }] },
  { label: 'Materials & parts', values: [{ text: 'Included' }, { text: 'Not mentioned', flag: true }, { text: 'Included' }] },
  { label: 'Warranty', values: [{ text: '[x] years' }, { text: '[x] years' }, { text: 'Not stated', flag: true }] },
  { label: 'Deposit', values: [{ text: '[25%]' }, { strong: '[50%]', text: ' — higher than usual' }, { text: '[30%]' }] },
  { label: 'Things to ask', values: [{ text: '1' }, { text: '3' }, { text: '2' }] },
  { label: 'Trader checks', values: [{ text: 'Gas Safe · Companies House · trade body — in Quote Check', muted: true }] },
]

const LOCKED_ROWS = ['Labour (hours × rate)', 'Fixtures & fittings', 'Making good & clear-up']

const MARKER_POSITIONS = [52, 30, 60, 41, 70]

const TOOLS = [
  { title: 'Ask for clarification', desc: 'Tick the questions, we write the message and send it from here.', Icon: CircleHelp },
  { title: 'Negotiate a better price', desc: 'A plan backed by the UK price check, plus a ready message.', Icon: HandCoins },
  { title: 'Compare line by line', desc: 'Every item side by side, with typical UK prices.', Icon: Columns3 },
  { title: 'Check the traders', desc: 'Gas Safe, Companies House, trade bodies and quote details.', Icon: ShieldCheck },
]

const EXTRAS = [
  { title: 'Unlimited re-checks', desc: 'Add another quote or a revised one — free' },
  { title: 'Replies read for you', desc: 'We check traders actually answered' },
  { title: 'Before-you-sign pack', desc: 'Agreed scope, payment plan, terms checklist' },
  { title: 'Money-back promise', desc: 'Nothing worth asking or saving? Full refund' },
]

const fileKey = (file: File) => `${file.name}:${file.size}:${file.lastModified}`

const quoteLetter = (index: number) => String.fromCharCode(65 + (index % 26))

function SummaryValue({ cell }: { cell: SummaryCell }) {
  if (cell.flag) {
    return (
      <Box
        component="span"
        sx={{ display: 'inline-block', fontWeight: 650, fontSize: 13, color: tokens.orangeDark, bgcolor: tokens.cream, border: `1.5px dashed ${tokens.orange}`, borderRadius: '6px', px: 1, py: 0.25 }}
      >
        {cell.text}
      </Box>
    )
  }
  return (
    <Box component="span" sx={{ color: cell.muted ? tokens.muted : 'inherit', fontSize: cell.muted ? 13 : 'inherit' }}>
      {cell.strong && <Box component="strong" sx={{ color: tokens.ink }}>{cell.strong}</Box>}
      {cell.text}
    </Box>
  )
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function isSupportedFile(file: File) {
  return file.type === 'application/pdf' || file.type.startsWith('image/') || file.name.toLowerCase().endsWith('.eml')
}

export function FreeSummaryPage() {
  const fileInput = useRef<HTMLInputElement>(null)
  const cameraInput = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [phase, setPhase] = useState<'upload' | 'summary'>('upload')
  const activeStep = phase === 'upload' ? 0 : 1


  const addFiles = (selectedFiles: FileList | File[]) => {
    const accepted: File[] = []
    const rejected: string[] = []

    for (const file of Array.from(selectedFiles)) {
      if (!isSupportedFile(file)) {
        rejected.push(`${file.name}: choose a PDF, image or .eml file.`)
      } else if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: files must be 20 MB or smaller.`)
      } else {
        accepted.push(file)
      }
    }

    if (accepted.length > 0) {
      setFiles((current) => {
        const existing = new Set(current.map((file) => `${file.name}:${file.size}:${file.lastModified}`))
        return [...current, ...accepted.filter((file) => !existing.has(`${file.name}:${file.size}:${file.lastModified}`))]
      })
      setNotice('')
    }
    setError(rejected.join(' '))
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) addFiles(event.target.files)
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    addFiles(event.dataTransfer.files)
  }

  const removeFile = (fileToRemove: File) => {
    setFiles((current) => current.filter((file) => file !== fileToRemove))
    setNotice('')
  }

  return (
    <Box
      sx={{
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        background: `radial-gradient(1100px 520px at 50% -10%, ${tokens.orangeSoft} 0%, #FFF9F2 55%, #FFF9F2 100%)`,
      }}
    >
      <Box component="header" sx={{ bgcolor: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(6px)', borderBottom: `1px solid ${tokens.border}`, position: 'sticky', top: 0, zIndex: 1 }}>
        <Container maxWidth="lg">
          <Stack component="nav" aria-label="Main" direction="row" sx={{ minHeight: 64, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Logo />
            <Button component={RouterLink} to="/" color="inherit">Save & exit</Button>
          </Stack>
        </Container>
      </Box>

      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          px: { xs: 1.5, sm: 2.5 },
          py: { xs: 3, sm: 4, md: 6 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: phase === 'upload' ? 880 : 960, mx: 'auto' }}>
          <Box
            component="ol"
            aria-label="Quote review steps"
            sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, listStyle: 'none', p: 0, m: '0 0 1.5rem' }}
          >
            {steps.map((label, index) => (
              <Box key={label} sx={{ display: 'flex', alignItems: 'center', flex: index < steps.length - 1 ? 1 : '0 0 auto' }}>
                <Box
                  component="li"
                  aria-current={index === activeStep ? 'step' : undefined}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: { xs: 0.75, sm: 1 },
                    px: { xs: 1, sm: 1.5 },
                    py: 0.75,
                    borderRadius: '999px',
                    border: `1.5px solid ${index === activeStep ? tokens.orange : '#E5DACE'}`,
                    bgcolor: index === activeStep ? tokens.orange : index < activeStep ? tokens.orangeSoft : '#FFFFFF',
                    color: index === activeStep ? '#FFFFFF' : tokens.muted,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      fontSize: 11,
                      fontWeight: 800,
                      flexShrink: 0,
                      bgcolor: index === activeStep ? 'rgba(255,255,255,0.25)' : '#F3EAE0',
                      color: index === activeStep ? '#FFFFFF' : tokens.muted,
                    }}
                  >
                    {index + 1}
                  </Box>
                  <Typography component="span" sx={{ fontSize: { xs: 11, sm: 13 }, fontWeight: index === activeStep ? 700 : 500, lineHeight: 1 }}>
                    {label}
                  </Typography>
                </Box>
                {index < steps.length - 1 && <Box sx={{ flex: 1, height: 1.5, bgcolor: index < activeStep ? tokens.orange : '#E5DACE', mx: { xs: 0.5, sm: 1 } }} />}
              </Box>
            ))}
          </Box>

          {phase === 'upload' && (
          <Paper
            component="section"
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 3, md: 4 },
              borderRadius: '16px',
              borderColor: '#E8D9C6',
              boxShadow: '0 24px 60px rgba(89, 54, 25, 0.1)',
            }}
          >
            <Stack spacing={{ xs: 2, md: 2.5 }}>
              {phase === 'upload' && (
                <>
              <Stack spacing={0.75} sx={{ textAlign: 'left', maxWidth: 560 }}>
                <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Free quote summary
                </Typography>
                <Typography component="h1" sx={{ fontSize: { xs: 24, sm: 30 }, lineHeight: 1.15, fontWeight: 750 }}>
                  Just drop in your quote. No forms.
                </Typography>
                <Typography sx={{ color: tokens.body, fontSize: { xs: 13, sm: 14.5 }, lineHeight: 1.5 }}>
                  Add one or more quotes for a clear, plain-English review. No price fields to fill in.
                </Typography>
              </Stack>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1.5 }}>
                <Box
                  onDragOver={(event) => { event.preventDefault(); setIsDragging(true) }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  sx={{
                    minHeight: { xs: 148, sm: 172 },
                    p: { xs: 1.75, sm: 2 },
                    border: `1.5px dashed ${isDragging ? tokens.orange : '#D8A77A'}`,
                    borderRadius: '12px',
                    bgcolor: isDragging ? tokens.orangeSoft : '#FFF8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 0.75,
                    transition: 'background-color 140ms, border-color 140ms, box-shadow 140ms',
                    boxShadow: isDragging ? '0 0 0 4px rgba(194, 65, 12, 0.12)' : 'none',
                  }}
                >
                  <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: '#FFE8CF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={22} strokeWidth={1.8} color={tokens.orangeDark} aria-hidden="true" />
                  </Box>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 750 }}>Drop a PDF</Typography>
                  <Typography sx={{ color: tokens.muted, fontSize: 11.5 }}>From your trader’s email or portal</Typography>
                  <Button size="small" variant="outlined" onClick={() => fileInput.current?.click()} startIcon={<Upload size={15} />} sx={{ mt: 0.25, minHeight: 36 }}>
                    Browse files
                  </Button>
                  <input ref={fileInput} hidden type="file" accept="application/pdf,image/*,.eml" multiple onChange={handleFileChange} />
                </Box>

                <Box
                  sx={{
                    minHeight: { xs: 148, sm: 172 },
                    p: { xs: 1.75, sm: 2 },
                    border: '1px solid #E8D9C6',
                    borderRadius: '12px',
                    bgcolor: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 0.75,
                  }}
                >
                  <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: '#FFE8CF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Camera size={22} strokeWidth={1.8} color={tokens.orangeDark} aria-hidden="true" />
                  </Box>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 750 }}>Snap a photo</Typography>
                  <Typography sx={{ color: tokens.muted, fontSize: 11.5 }}>Handwritten or printed · multiple pages</Typography>
                  <Button size="small" variant="outlined" onClick={() => cameraInput.current?.click()} startIcon={<Image size={15} />} sx={{ mt: 0.25, minHeight: 36 }}>
                    Use camera
                  </Button>
                  <input ref={cameraInput} hidden type="file" accept="image/*" capture="environment" multiple onChange={handleFileChange} />
                </Box>

                <Box
                  sx={{
                    minHeight: { xs: 148, sm: 172 },
                    p: { xs: 1.75, sm: 2 },
                    border: '1px dashed #E0D2C0',
                    borderRadius: '12px',
                    bgcolor: '#F8F1E8',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 0.75,
                    opacity: 0.85,
                  }}
                >
                  <Box sx={{ width: 44, height: 44, borderRadius: '50%', bgcolor: '#EFE3D3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={22} strokeWidth={1.8} color={tokens.muted} aria-hidden="true" />
                  </Box>
                  <Typography sx={{ fontSize: 14.5, fontWeight: 750 }}>Email forwarding</Typography>
                  <Typography sx={{ color: tokens.muted, fontSize: 11.5 }}>Personal inbox setup is coming soon</Typography>
                  <Box sx={{ px: 1, py: 0.25, borderRadius: '999px', bgcolor: '#EFE3D3' }}>
                    <Typography sx={{ color: tokens.muted, fontSize: 9.5, fontWeight: 700, letterSpacing: '0.06em' }}>NOT CONNECTED</Typography>
                  </Box>
                </Box>
              </Box>

              {error && <Alert severity="error" role="alert" sx={{ py: 0 }}>{error}</Alert>}
              {notice && <Alert severity="info" role="status" sx={{ py: 0 }}>{notice}</Alert>}

              {files.length > 0 && (
                <Box sx={{ border: `1px solid ${tokens.border}`, borderRadius: '10px', p: 1.5, bgcolor: '#FFFDFB' }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 0.5, mb: 1 }}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 750 }}>Selected quotes · {files.length}</Typography>
                    <Typography sx={{ color: tokens.muted, fontSize: 10.5 }}>Files stay on this device until upload is available.</Typography>
                  </Stack>
                  <Stack spacing={0.5} sx={{ maxHeight: 140, overflowY: 'auto' }}>
                    {files.map((file) => (
                      <Stack
                        key={`${file.name}:${file.size}:${file.lastModified}`}
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: 'center', py: 0.5, px: 0.75, borderRadius: '8px', bgcolor: '#FFFFFF', border: '1px solid #F0ECE5' }}
                      >
                        <FileText size={16} color={tokens.orangeDark} aria-hidden="true" />
                        <Typography sx={{ minWidth: 0, flex: 1, fontSize: 12, overflowWrap: 'anywhere' }}>{file.name}</Typography>
                        <Typography sx={{ flexShrink: 0, color: tokens.muted, fontSize: 10.5 }}>{formatFileSize(file.size)}</Typography>
                        <IconButton aria-label={`Remove ${file.name}`} size="small" onClick={() => removeFile(file)}>
                          <Trash2 size={14} />
                        </IconButton>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              )}

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1, pt: 0.5, borderTop: `1px solid ${tokens.border}` }}>
                <Typography sx={{ color: tokens.muted, fontSize: 11.5 }}>PDF, image or .eml · up to 20 MB per file</Typography>
                <Button
                  variant="contained"
                  size="medium"
                  disabled={files.length === 0}
                  endIcon={<ArrowRight size={18} />}
                  onClick={() => setPhase('summary')}
                >
                  See my free summary
                </Button>
              </Stack>
                </>
              )}
            </Stack>
          </Paper>
          )}

          {phase === 'summary' && (
            <Stack spacing={{ xs: 2.5, md: 3 }}>
              {/* Free summary table */}
              <Paper
                component="section"
                variant="outlined"
                aria-labelledby="free-summary-title"
                sx={{ borderRadius: '16px', borderWidth: 2, borderColor: tokens.orange, overflow: 'hidden', boxShadow: cardShadow }}
              >
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', gap: 1.5, p: { xs: 2, sm: 3 }, pb: { xs: 1.5, sm: 2 } }}
                >
                  <Stack spacing={0.5}>
                    <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      Free summary · [Job type] · [Region]
                    </Typography>
                    <Typography id="free-summary-title" component="h1" sx={{ fontSize: { xs: 22, sm: 26 }, lineHeight: 1.2, fontWeight: 750 }}>
                      {files.length} {files.length === 1 ? 'quote' : 'quotes'} at a glance
                    </Typography>
                  </Stack>
                  <Button variant="outlined" startIcon={<Plus size={16} />} onClick={() => setPhase('upload')} sx={{ flexShrink: 0, alignSelf: { xs: 'flex-start', sm: 'auto' } }}>
                    Add another quote
                  </Button>
                </Stack>

                <Box sx={{ overflowX: 'auto' }}>
                  <Box component="table" sx={{ width: '100%', minWidth: 560, borderCollapse: 'collapse', fontSize: 14.5 }}>
                    <Box component="thead">
                      <Box component="tr" sx={{ bgcolor: tokens.cream }}>
                        <Box component="th" scope="col" sx={{ width: '30%', p: '12px 24px', borderTop: `1px solid ${tokens.border}`, borderBottom: `1px solid ${tokens.border}` }}>
                          <Box component="span" sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>Check</Box>
                        </Box>
                        {files.map((file, fileIndex) => (
                          <Box
                            component="th"
                            scope="col"
                            key={`head-${fileKey(file)}`}
                            sx={{ textAlign: 'left', p: '12px 16px', borderTop: `1px solid ${tokens.border}`, borderBottom: `1px solid ${tokens.border}`, verticalAlign: 'bottom' }}
                          >
                            <Typography component="span" sx={{ display: 'block', fontSize: 14.5, fontWeight: 750 }}>Quote {quoteLetter(fileIndex)}</Typography>
                            <Typography component="span" sx={{ display: 'block', color: tokens.muted, fontSize: 11.5, fontWeight: 500, overflowWrap: 'anywhere' }}>{file.name}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                    <Box component="tbody">
                      {SUMMARY_ROWS.map((row) => (
                        <Box component="tr" key={row.label} sx={{ '& > *': { borderTop: '1px solid #F3E8DA' } }}>
                          <Box component="th" scope="row" sx={{ textAlign: 'left', p: '13px 24px', fontWeight: 650, color: tokens.ink }}>
                            {row.label}
                          </Box>
                          {files.map((file, fileIndex) => (
                            <Box component="td" key={`${row.label}-${fileKey(file)}`} sx={{ p: '13px 16px', color: tokens.body, verticalAlign: 'top' }}>
                              <SummaryValue cell={row.values[fileIndex % row.values.length]} />
                            </Box>
                          ))}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>

                {/* Locked line items teaser */}
                <Box sx={{ position: 'relative', borderTop: '1px solid #F3E8DA' }}>
                  <Box aria-hidden="true" sx={{ opacity: 0.35, filter: 'blur(1.5px)', pb: 1, userSelect: 'none' }}>
                    {LOCKED_ROWS.map((label) => (
                      <Stack key={label} direction="row" sx={{ gap: 2, px: 3, py: 1.5, borderBottom: '1px solid #F3E8DA', fontSize: 14 }}>
                        <Box sx={{ flex: '0 0 30%' }}>{label}</Box>
                        {files.map((file) => <Box key={`${label}-${fileKey(file)}`} sx={{ flex: 1 }}>£[x]</Box>)}
                      </Stack>
                    ))}
                  </Box>
                  <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center', bgcolor: tokens.white, border: `1.5px solid ${tokens.orange}`, borderRadius: '999px', px: 2, py: 1, boxShadow: '0 6px 18px rgba(89, 54, 25, 0.12)' }}
                    >
                      <Lock size={15} color={tokens.orangeDark} aria-hidden="true" />
                      <Typography sx={{ fontSize: 13.5, fontWeight: 650, color: tokens.ink }}>
                        + [11] more line items with typical UK prices — in the Quote Report
                      </Typography>
                    </Stack>
                  </Box>
                </Box>
              </Paper>

              {/* UK price check */}
              <Paper component="section" variant="outlined" aria-labelledby="price-check-title" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 }, boxShadow: cardShadow }}>
                <Stack spacing={1.5}>
                  <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1.5, alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <Typography id="price-check-title" component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>UK price check</Typography>
                    <Typography sx={{ color: tokens.muted, fontSize: 13 }}>Updated [quarter]</Typography>
                  </Stack>
                  <Box sx={{ position: 'relative', height: 48 }}>
                    <Box aria-hidden="true" sx={{ position: 'absolute', left: 0, right: 0, top: 22, height: 8, borderRadius: 4, bgcolor: '#F3E8DA' }} />
                    <Box aria-hidden="true" sx={{ position: 'absolute', left: '25%', width: '40%', top: 22, height: 8, borderRadius: 4, bgcolor: tokens.orangeBright, opacity: 0.55 }} />
                    {files.map((file, fileIndex) => (
                      <Stack
                        key={`marker-${fileKey(file)}`}
                        aria-label={`Quote ${quoteLetter(fileIndex)} position (illustrative)`}
                        sx={{ position: 'absolute', top: 0, left: `${MARKER_POSITIONS[fileIndex % MARKER_POSITIONS.length]}%`, transform: 'translateX(-50%)', alignItems: 'center' }}
                      >
                        <Typography component="span" sx={{ fontSize: 12, fontWeight: 800, color: tokens.orangeDark, lineHeight: 1.4 }}>{quoteLetter(fileIndex)}</Typography>
                        <Box component="span" aria-hidden="true" sx={{ width: 2, height: 28, bgcolor: tokens.ink, borderRadius: 1 }} />
                      </Stack>
                    ))}
                  </Box>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', color: tokens.muted, fontSize: 13, gap: 1 }}>
                    <span>£[low]</span>
                    <Box component="span" sx={{ color: tokens.body, fontWeight: 600 }}>Typical range £[a]–£[b]</Box>
                    <span>£[high]</span>
                  </Stack>
                  <Typography sx={{ color: tokens.muted, fontSize: 12, lineHeight: 1.5 }}>
                    Benchmarks: [licensed UK repair &amp; maintenance unit rates] · [trade-platform completed-job data] · government materials price index · anonymised user quotes. A guide, not a valuation.
                  </Typography>
                </Stack>
              </Paper>

              <Alert severity="info" sx={{ py: 0 }}>
                This is a placeholder summary — quote parsing is not connected yet. Figures shown are illustrative only.
              </Alert>

              {/* What next */}
              <Stack component="section" aria-labelledby="next-title" spacing={2}>
                <Stack spacing={0.5}>
                  <Typography id="next-title" component="h2" sx={{ fontSize: { xs: 20, sm: 24 }, fontWeight: 750, lineHeight: 1.2 }}>
                    What would you like to do next?
                  </Typography>
                  <Typography sx={{ color: tokens.body, fontSize: 15 }}>
                    Everything happens here — write, send and get replies without leaving the app.
                  </Typography>
                </Stack>

                {/* Bundle: Quote Check & Trader Check */}
                <Paper variant="outlined" sx={{ borderRadius: '16px', borderWidth: 2, borderColor: tokens.orange, p: { xs: 2, sm: 3 }, boxShadow: cardShadow }}>
                  <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5 }}>
                      <Stack spacing={0.25}>
                        <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                          Quote Check &amp; Trader Check
                        </Typography>
                        <Typography component="h3" sx={{ fontSize: { xs: 17, sm: 20 }, fontWeight: 750, lineHeight: 1.3 }}>
                          £6.99 unlocks all 4 tools — one payment, money-back promise
                        </Typography>
                      </Stack>
                      <Button component={RouterLink} to="/pricing" variant="contained" endIcon={<ArrowRight size={18} />} sx={{ flexShrink: 0 }}>
                        Unlock all 4 for £6.99
                      </Button>
                    </Stack>

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 1.5 }}>
                      {TOOLS.map(({ title, desc, Icon }) => (
                        <Box key={title} sx={{ border: `1px solid ${tokens.border}`, borderRadius: '12px', p: 2, bgcolor: tokens.white, display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                            <Box sx={{ width: 36, height: 36, borderRadius: '50%', bgcolor: tokens.orangeSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <Icon size={18} strokeWidth={1.8} color={tokens.orangeDark} aria-hidden="true" />
                            </Box>
                            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: tokens.muted }}>
                              <Lock size={12} aria-hidden="true" />
                              <Typography sx={{ fontSize: 11, fontWeight: 700 }}>Locked</Typography>
                            </Stack>
                          </Stack>
                          <Typography sx={{ fontSize: 15, fontWeight: 750 }}>{title}</Typography>
                          <Typography sx={{ color: tokens.body, fontSize: 13.5, lineHeight: 1.45 }}>{desc}</Typography>
                        </Box>
                      ))}
                    </Box>

                    <Stack spacing={1.25} sx={{ borderTop: `1px solid ${tokens.border}`, pt: 2 }}>
                      <Typography sx={{ color: tokens.muted, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        Also included for 30 days
                      </Typography>
                      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, gap: 1.25 }}>
                        {EXTRAS.map((extra) => (
                          <Box key={extra.title} sx={{ bgcolor: tokens.cream, borderRadius: '10px', p: '12px 14px' }}>
                            <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{extra.title}</Typography>
                            <Typography sx={{ color: tokens.body, fontSize: 13 }}>{extra.desc}</Typography>
                          </Box>
                        ))}
                      </Box>
                    </Stack>
                  </Stack>
                </Paper>

                {/* Bundle: Project Pass */}
                <Paper variant="outlined" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 }, bgcolor: tokens.white, boxShadow: cardShadow }}>
                  <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5 }}>
                      <Stack spacing={0.25}>
                        <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                          Project Pass · 3 months
                        </Typography>
                        <Typography component="h3" sx={{ fontSize: { xs: 17, sm: 20 }, fontWeight: 750, lineHeight: 1.3 }}>
                          £14.99 — all 4 tools above, plus tracking until the final invoice
                        </Typography>
                        <Typography sx={{ color: tokens.body, fontSize: 14 }}>
                          Includes your own project dashboard: progress, messages, documents and reminders.
                        </Typography>
                      </Stack>
                      <Button component={RouterLink} to="/pricing" variant="outlined" sx={{ flexShrink: 0 }}>
                        Get Project Pass
                      </Button>
                    </Stack>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start', border: `1px solid ${tokens.border}`, borderRadius: '12px', p: 2 }}>
                      <Box sx={{ width: 36, height: 36, flexShrink: 0, borderRadius: '50%', bgcolor: tokens.orangeSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ClipboardCheck size={18} strokeWidth={1.8} color={tokens.orangeDark} aria-hidden="true" />
                      </Box>
                      <Stack spacing={0.25}>
                        <Typography sx={{ fontSize: 15, fontWeight: 750 }}>Track the job &amp; check the invoice</Typography>
                        <Typography sx={{ color: tokens.body, fontSize: 13.5, lineHeight: 1.45 }}>
                          Log agreed changes, get reminders, and we check the final bill before you pay.
                        </Typography>
                      </Stack>
                    </Stack>
                  </Stack>
                </Paper>
              </Stack>

              <Button
                variant="text"
                size="small"
                startIcon={<ArrowLeft size={16} />}
                onClick={() => setPhase('upload')}
                sx={{ alignSelf: 'flex-start', color: tokens.muted }}
              >
                Back to quotes
              </Button>
            </Stack>
          )}
        </Box>
      </Box>
    </Box>
  )
}
