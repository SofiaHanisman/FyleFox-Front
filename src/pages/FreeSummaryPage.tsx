import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, CircularProgress, Container, IconButton, Paper, Stack, Typography } from '@mui/material'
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
import { usePlan } from '../features/plans/hooks'
import { getQuoteSummary, type QuoteSummary } from '../features/quotes/api'
import { getErrorMessage } from '../lib/api'
import { tokens } from '../theme'

const MAX_TOTAL_SIZE = 14 * 1024 * 1024
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_FILES_FREE = 2
const MAX_FILES_QUOTE_AI = 4

const steps = ['Drop in quotes', 'Free summary', 'Take action']

const cardShadow = '0 24px 60px rgba(89, 54, 25, 0.08)'

type SummaryCell = { text: string; strong?: string; flag?: boolean; muted?: boolean; badge?: 'included' | 'not_included'; note?: string }

const scopeLabels = { included: 'Included', missing: 'Missing', not_mentioned: 'Not mentioned', extra_cost: 'Extra cost' }
const priceLabels = { within_range: 'Within typical range', looks_low: 'Looks low', looks_high: 'Looks high', unclear: 'Unclear' }
const formatMoney = (value: number | null) => value === null ? 'Not stated' : new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value)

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

function SummaryValue({ cell }: { cell: SummaryCell }) {
  if (cell.badge) {
    return (
      <Box component="span">
        <Box component="span" sx={{ display: 'inline-block', fontWeight: 650, fontSize: 13, color: cell.badge === 'included' ? '#166534' : '#991B1B', bgcolor: cell.badge === 'included' ? '#DCFCE7' : '#FEE2E2', borderRadius: '6px', px: 1, py: 0.25 }}>
          {cell.text}
        </Box>
        {cell.note && <> — {cell.note}</>}
      </Box>
    )
  }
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
  return /\.(pdf|jpe?g|png|gif|webp|eml)$/i.test(file.name)
    || ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'message/rfc822'].includes(file.type)
}

export function FreeSummaryPage() {
  const { data: plan } = usePlan()
  const maxFiles = plan?.entitlements.quoteAi ? MAX_FILES_QUOTE_AI : MAX_FILES_FREE
  const fileInput = useRef<HTMLInputElement>(null)
  const cameraInput = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<QuoteSummary | null>(null)
  const [phase, setPhase] = useState<'upload' | 'summary'>('upload')
  const activeStep = phase === 'upload' ? 0 : 1

  const addFiles = (selectedFiles: FileList | File[]) => {
    if (loading) return
    const accepted: File[] = []
    const rejected: string[] = []
    const existing = new Set(files.map(fileKey))
    let totalSize = files.reduce((total, file) => total + file.size, 0)

    for (const file of Array.from(selectedFiles)) {
      if (existing.has(fileKey(file))) {
        continue
      } else if (!isSupportedFile(file)) {
        rejected.push(`${file.name}: choose a PDF, JPEG, PNG, GIF, WebP or .eml file.`)
      } else if (file.size === 0) {
        rejected.push(`${file.name}: the file is empty.`)
      } else if ((file.type.startsWith('image/') || /\.(jpe?g|png|gif|webp)$/i.test(file.name)) && file.size > MAX_IMAGE_SIZE) {
        rejected.push(`${file.name}: photos must be 5 MB or smaller.`)
      } else if (files.length + accepted.length >= maxFiles) {
        rejected.push(`Add up to ${maxFiles} quotes at a time${maxFiles === MAX_FILES_FREE ? '. QuoteAI allows up to 4' : ''}.`)
      } else if (totalSize + file.size > MAX_TOTAL_SIZE) {
        rejected.push('These files are too large together. The limit is 14 MB.')
      } else {
        accepted.push(file)
        existing.add(fileKey(file))
        totalSize += file.size
      }
    }

    if (accepted.length > 0) {
      setFiles((current) => [...current, ...accepted])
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
    setError('')
  }

  const submitQuotes = async () => {
    if (loading || files.length === 0) return
    setError('')
    setLoading(true)
    try {
      const result = await getQuoteSummary(files)
      const labels = new Set(result.quotes.map((quote) => quote.label))
      if (labels.size !== files.length || files.some((_, index) => !labels.has(String.fromCharCode(65 + index)))) {
        throw new Error('The review did not include every quote. Please try again.')
      }
      result.quotes.sort((first, second) => first.label.localeCompare(second.label))
      setSummary(result)
      setPhase('summary')
    } catch (requestError) {
      setError(requestError instanceof Error && !('isAxiosError' in requestError)
        ? requestError.message
        : getErrorMessage(requestError, 'Could not review the quotes. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  const scopeItems = [...new Set(summary?.quotes.flatMap((quote) => quote.scope.map((item) => item.item)) ?? [])]
  const pricedQuotes = summary?.quotes.filter((quote) => quote.quoted_total !== null) ?? []
  const priceRange = summary?.price_range
  const priceValues = priceRange ? [priceRange.low, priceRange.high, priceRange.typical_low, priceRange.typical_high, ...pricedQuotes.map((quote) => quote.quoted_total!)] : []
  const chartLow = priceValues.length ? Math.min(...priceValues) : 0
  const chartHigh = priceValues.length ? Math.max(...priceValues, chartLow + 1) : 1
  const summaryRows: { label: string; values: SummaryCell[] }[] = summary ? [
    { label: 'Quoted total', values: summary.quotes.map((quote) => ({ text: formatMoney(quote.quoted_total) })) },
    { label: 'VAT', values: summary.quotes.map((quote) => ({ text: quote.audit_facts?.vat_conflict ? 'Conflicting statements' : quote.vat_included === null ? 'Not stated or unclear' : quote.vat_included ? 'Included' : 'Not included', badge: quote.vat_included === null || quote.audit_facts?.vat_conflict ? undefined : quote.vat_included ? 'included' : 'not_included' })) },
    { label: 'UK price check', values: summary.quotes.map((quote) => ({ strong: priceLabels[quote.price_check.verdict], text: quote.price_check.note ? ` — ${quote.price_check.note}` : '', flag: false })) },
    ...scopeItems.map((item) => ({ label: item, values: summary.quotes.map((quote) => {
      const scope = quote.scope.find((entry) => entry.item === item)
      if (scope?.status === 'included') return { text: scopeLabels.included, badge: 'included' as const, note: scope.note ?? undefined }
      return { text: scope ? `${scopeLabels[scope.status]}${scope.note ? ` — ${scope.note}` : ''}` : 'Not mentioned', flag: scope?.status === 'missing' || scope?.status === 'extra_cost' }
    }) })),
    { label: 'Warranty', values: summary.quotes.map((quote) => ({ text: quote.audit_facts?.warranty_conflict ? 'Conflicting statements' : quote.warranty ?? 'Not stated or unclear' })) },
    { label: 'Deposit', values: summary.quotes.map((quote) => ({ text: `${quote.deposit_percent === null ? 'Not stated' : `${quote.deposit_percent}%`}${quote.deposit_note ? ` — ${quote.deposit_note}` : ''}` })) },
    { label: 'Priced line items', values: summary.quotes.map((quote) => ({ text: quote.line_item_count === null ? 'Not verified' : `${quote.line_item_count} (AI-extracted)` })) },
  ] : []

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
                  <Button size="small" variant="outlined" disabled={loading} onClick={() => fileInput.current?.click()} startIcon={<Upload size={15} />} sx={{ mt: 0.25, minHeight: 36 }}>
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
                  <Button size="small" variant="outlined" disabled={loading} onClick={() => cameraInput.current?.click()} startIcon={<Image size={15} />} sx={{ mt: 0.25, minHeight: 36 }}>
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
              {loading && <Alert severity="info" role="status" sx={{ py: 0 }}>Reviewing your quotes. This may take a little while.</Alert>}

              {files.length > 0 && (
                <Box sx={{ border: `1px solid ${tokens.border}`, borderRadius: '10px', p: 1.5, bgcolor: '#FFFDFB' }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 0.5, mb: 1 }}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 750 }}>Selected quotes · {files.length}</Typography>
                    <Typography sx={{ color: tokens.muted, fontSize: 10.5 }}>Files are sent for review and are not stored by this app.</Typography>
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
                        <IconButton aria-label={`Remove ${file.name}`} size="small" disabled={loading} onClick={() => removeFile(file)}>
                          <Trash2 size={14} />
                        </IconButton>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              )}

              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1, pt: 0.5, borderTop: `1px solid ${tokens.border}` }}>
                <Typography sx={{ color: tokens.muted, fontSize: 11.5 }}>Up to {maxFiles} files, 14 MB total · photos up to 5 MB</Typography>
                <Button
                  variant="contained"
                  size="medium"
                  disabled={files.length === 0 || loading}
                  endIcon={loading ? <CircularProgress size={18} /> : <ArrowRight size={18} />}
                  onClick={submitQuotes}
                >
                  {loading ? 'Reviewing quotes' : 'See my free summary'}
                </Button>
              </Stack>
                </>
              )}
            </Stack>
          </Paper>
          )}

          {phase === 'summary' && summary && (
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
                      {['Free summary', summary.job_type, summary.region].filter(Boolean).join(' · ')}
                    </Typography>
                    <Typography id="free-summary-title" component="h1" sx={{ fontSize: { xs: 22, sm: 26 }, lineHeight: 1.2, fontWeight: 750 }}>
                      {summary.quotes.length} {summary.quotes.length === 1 ? 'quote' : 'quotes'} at a glance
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
                        {summary.quotes.map((quote) => (
                          <Box
                            component="th"
                            scope="col"
                            key={quote.label}
                            sx={{ textAlign: 'left', p: '12px 16px', borderTop: `1px solid ${tokens.border}`, borderBottom: `1px solid ${tokens.border}`, verticalAlign: 'bottom' }}
                          >
                            <Typography component="span" sx={{ display: 'block', fontSize: 14.5, fontWeight: 750 }}>Quote {quote.label}{quote.trader_name ? ` · ${quote.trader_name}` : ''}</Typography>
                            <Typography component="span" sx={{ display: 'block', color: tokens.muted, fontSize: 11.5, fontWeight: 500, overflowWrap: 'anywhere' }}>{quote.file_name}</Typography>
                            {!quote.is_quote && <Typography component="span" sx={{ display: 'block', color: tokens.orangeDark, fontSize: 11.5 }}>Not a property-work quote</Typography>}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                    <Box component="tbody">
                      {summaryRows.map((row) => (
                        <Box component="tr" key={row.label} sx={{ '& > *': { borderTop: '1px solid #F3E8DA' } }}>
                          <Box component="th" scope="row" sx={{ textAlign: 'left', p: '13px 24px', fontWeight: 650, color: tokens.ink }}>
                            {row.label}
                          </Box>
                          {summary.quotes.map((quote, index) => (
                            <Box component="td" key={`${row.label}-${quote.label}`} sx={{ p: '13px 16px', color: tokens.body, verticalAlign: 'top' }}>
                              <SummaryValue cell={row.values[index]} />
                            </Box>
                          ))}
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>

                <Typography sx={{ p: { xs: 2, sm: 3 }, borderTop: `1px solid ${tokens.border}`, color: tokens.body, lineHeight: 1.5 }}>{summary.overall_note}</Typography>
              </Paper>

              <Paper component="section" variant="outlined" aria-labelledby="audit-title" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 }, boxShadow: cardShadow }}>
                <Stack spacing={2}>
                  <Box>
                    <Typography id="audit-title" component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>Issues to review</Typography>
                    <Typography sx={{ color: tokens.muted, fontSize: 13, mt: 0.5 }}>AI findings and extracted figures may be incomplete or incorrect. Check the original quote before acting.</Typography>
                  </Box>
                  {summary.quotes.map((quote) => (
                    <Box key={quote.label}>
                      <Typography component="h3" sx={{ fontSize: 15, fontWeight: 750, mb: 1 }}>Quote {quote.label}{quote.trader_name ? ` · ${quote.trader_name}` : ''}</Typography>
                      {(quote.audit_findings ?? []).length > 0 ? (
                        <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                          {quote.audit_findings.map((finding, index) => (
                            <Box component="li" key={`${quote.label}-${index}`} sx={{ borderLeft: `3px solid ${tokens.orange}`, pl: 1.5 }}>
                              <Typography sx={{ fontSize: 14, fontWeight: 700, overflowWrap: 'anywhere' }}>{finding.title}</Typography>
                              <Typography sx={{ color: tokens.body, fontSize: 13.5, lineHeight: 1.5, overflowWrap: 'anywhere' }}>{finding.detail}</Typography>
                              <Typography sx={{ color: tokens.muted, fontSize: 12, lineHeight: 1.5, overflowWrap: 'anywhere' }}>{finding.source === 'calculation' ? 'Calculation' : 'AI finding'} · Evidence: {finding.evidence}</Typography>
                            </Box>
                          ))}
                        </Stack>
                      ) : <Typography sx={{ color: tokens.muted, fontSize: 13 }}>No issues were identified. This does not mean the quote is free of errors.</Typography>}
                    </Box>
                  ))}
                </Stack>
              </Paper>

              {summary.price_range && (
              <Paper component="section" variant="outlined" aria-labelledby="price-check-title" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 }, boxShadow: cardShadow }}>
                <Stack spacing={1.5}>
                  <Typography id="price-check-title" component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>UK price check</Typography>
                  <Typography sx={{ color: tokens.body, fontWeight: 700 }}>Estimated typical range: {formatMoney(summary.price_range.typical_low)}–{formatMoney(summary.price_range.typical_high)}</Typography>
                  <Box aria-label="Price comparison scale">
                    <Stack spacing={1.5}>
                      {pricedQuotes.length > 0 ? pricedQuotes.map((quote) => (
                        <Box key={quote.label}>
                          <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
                            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Quote {quote.label}</Typography>
                            <Typography sx={{ fontSize: 13, color: tokens.body }}>{formatMoney(quote.quoted_total)}</Typography>
                          </Stack>
                          <Box
                            role="img"
                            aria-label={`Quote ${quote.label}: ${formatMoney(quote.quoted_total)}, on a scale from ${formatMoney(chartLow)} to ${formatMoney(chartHigh)}`}
                            sx={{ position: 'relative', height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #32a66a 0%, #f1c84b 50%, #db554b 100%)' }}
                          >
                            <Box sx={{ position: 'absolute', top: '50%', left: `clamp(7px, ${((quote.quoted_total! - chartLow) / (chartHigh - chartLow)) * 100}%, calc(100% - 7px))`, transform: 'translate(-50%, -50%)', width: 14, height: 14, borderRadius: '50%', bgcolor: tokens.ink, border: '2px solid white', boxShadow: '0 0 0 1px rgba(0,0,0,0.2)' }} />
                          </Box>
                        </Box>
                      )) : (
                        <Box>
                          <Typography sx={{ color: tokens.muted, fontSize: 13, mb: 0.75 }}>No quoted totals available to plot.</Typography>
                          <Box aria-hidden="true" sx={{ height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #32a66a 0%, #f1c84b 50%, #db554b 100%)' }} />
                        </Box>
                      )}
                    </Stack>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1, mt: 0.75, color: tokens.muted, fontSize: 12 }}>
                      <span>{formatMoney(chartLow)}</span>
                      <span>{formatMoney(chartHigh)}</span>
                    </Stack>
                  </Box>
                  <Typography sx={{ color: tokens.muted, fontSize: 12, lineHeight: 1.5 }}>
                    {summary.price_range.basis} This is an AI estimate, not a valuation.
                  </Typography>
                </Stack>
              </Paper>
              )}

              <Paper component="section" variant="outlined" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 }, boxShadow: cardShadow }}>
                <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750, mb: 1.5 }}>Questions to ask</Typography>
                <Stack spacing={2}>
                  {summary.quotes.map((quote) => (
                    <Box key={quote.label}>
                      <Typography sx={{ fontWeight: 700 }}>Quote {quote.label}{quote.trader_name ? ` · ${quote.trader_name}` : ''}</Typography>
                      {quote.questions_to_ask.length > 0 ? (
                        <Box component="ul" sx={{ pl: 2.5, my: 0.75, color: tokens.body }}>
                          {quote.questions_to_ask.map((question, index) => <li key={`${quote.label}-${index}`}>{question}</li>)}
                        </Box>
                      ) : <Typography sx={{ color: tokens.muted, fontSize: 13 }}>No questions suggested.</Typography>}
                    </Box>
                  ))}
                </Stack>
              </Paper>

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
