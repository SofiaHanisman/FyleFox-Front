import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, Container, IconButton, Paper, Stack, Typography } from '@mui/material'
import { ArrowLeft, ArrowRight, Camera, FileText, Image, Lock, Mail, Plus, Trash2, Upload } from 'lucide-react'

import { Logo } from '../features/auth/components/AuthLayout'
import { tokens } from '../theme'

const MAX_FILE_SIZE = 20 * 1024 * 1024

const steps = ['Drop in quotes', 'Free summary', 'Take action']

const SUMMARY_ROWS = [
  { label: 'Quoted total', values: ['£[x]', '£[x]', '£[x]'] },
  { label: 'Price check', values: ['Within typical range', 'Looks low — items may be missing', 'Within typical range'] },
  { label: 'Scope coverage', values: ['Included', 'Not mentioned', 'Included'] },
  { label: 'Warranty', values: ['[x] years', '[x] years', 'Not stated'] },
  { label: 'Deposit required', values: ['[25]%', '[50]% — higher than usual', '[30]%'] },
] as const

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
        <Box sx={{ width: '100%', maxWidth: 880, mx: 'auto' }}>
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

              {phase === 'summary' && (
                <>
                  <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'flex-start' }, justifyContent: 'space-between', gap: 1.5 }}>
                    <Stack spacing={0.5}>
                      <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                        Free summary
                      </Typography>
                      <Typography component="h1" sx={{ fontSize: { xs: 20, sm: 24 }, lineHeight: 1.2, fontWeight: 750 }}>
                        {files.length} {files.length === 1 ? 'quote' : 'quotes'} at a glance
                      </Typography>
                    </Stack>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Plus size={15} />}
                      onClick={() => setPhase('upload')}
                      sx={{ minHeight: 36, flexShrink: 0 }}
                    >
                      Add another quote
                    </Button>
                  </Stack>

                  <Box sx={{ overflowX: 'auto', border: `1px solid ${tokens.border}`, borderRadius: '10px' }}>
                    <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', minWidth: 480 }}>
                      <Box component="thead">
                        <Box component="tr">
                          <Box component="th" sx={{ textAlign: 'left', p: 1.25, fontSize: 12, fontWeight: 750, bgcolor: '#F8F1E8', borderBottom: `1px solid ${tokens.border}` }} />
                          {files.map((file) => (
                            <Box
                              component="th"
                              key={`head-${file.name}:${file.size}:${file.lastModified}`}
                              sx={{ textAlign: 'left', p: 1.25, fontSize: 12.5, fontWeight: 750, bgcolor: '#F8F1E8', borderBottom: `1px solid ${tokens.border}`, overflowWrap: 'anywhere' }}
                            >
                              {file.name}
                            </Box>
                          ))}
                        </Box>
                      </Box>
                      <Box component="tbody">
                        {SUMMARY_ROWS.map((row, rowIndex) => (
                          <Box component="tr" key={row.label}>
                            <Box component="td" sx={{ p: 1.25, fontSize: 12.5, fontWeight: 700, color: tokens.body, borderBottom: rowIndex < SUMMARY_ROWS.length - 1 ? '1px solid #F0ECE5' : 'none', whiteSpace: 'nowrap' }}>
                              {row.label}
                            </Box>
                            {files.map((file, fileIndex) => (
                              <Box
                                component="td"
                                key={`${row.label}-${file.name}:${file.size}:${file.lastModified}`}
                                sx={{ p: 1.25, fontSize: 12.5, color: tokens.body, borderBottom: rowIndex < SUMMARY_ROWS.length - 1 ? '1px solid #F0ECE5' : 'none' }}
                              >
                                {row.values[fileIndex % row.values.length]}
                              </Box>
                            ))}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>

                  <Alert severity="info" sx={{ py: 0 }}>
                    This is a placeholder summary — quote parsing is not connected yet. Figures shown are illustrative only.
                  </Alert>

                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: { sm: 'center' },
                      justifyContent: 'space-between',
                      gap: 1.5,
                      p: { xs: 1.75, sm: 2 },
                      borderRadius: '12px',
                      border: `1px solid ${tokens.border}`,
                      bgcolor: tokens.orangeSoft,
                    }}
                  >
                    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                      <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Lock size={19} strokeWidth={1.8} color={tokens.orangeDark} aria-hidden="true" />
                      </Box>
                      <Stack spacing={0.1}>
                        <Typography sx={{ fontSize: 14, fontWeight: 750 }}>Unlock the full report</Typography>
                        <Typography sx={{ color: tokens.muted, fontSize: 11.5 }}>Line-by-line breakdown, red flags and negotiation tips for every quote.</Typography>
                      </Stack>
                    </Stack>
                    <Button
                      component={RouterLink}
                      to="/pricing"
                      variant="contained"
                      size="medium"
                      endIcon={<ArrowRight size={18} />}
                      sx={{ flexShrink: 0 }}
                    >
                      Unlock full report
                    </Button>
                  </Box>

                  <Button
                    variant="text"
                    size="small"
                    startIcon={<ArrowLeft size={16} />}
                    onClick={() => setPhase('upload')}
                    sx={{ alignSelf: 'flex-start', color: tokens.muted }}
                  >
                    Back to quotes
                  </Button>
                </>
              )}
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  )
}