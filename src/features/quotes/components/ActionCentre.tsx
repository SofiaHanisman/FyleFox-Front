import { useState, type MouseEvent } from 'react'
import { Link as RouterLink } from 'react-router'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { ArrowRight, CircleHelp, Copy, HandCoins, Lock, Send } from 'lucide-react'

import { tokens } from '../../../theme'
import type { QuoteSummary, QuoteSummaryQuote } from '../api'

type Mode = 'clarify' | 'negotiate'
type Option = { id: string; label: string; line: string }
type SentMessage = { id: number; label: string; to: string; body: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const money = (value: number) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value)

function clarifyOptions(quote: QuoteSummaryQuote): Option[] {
  return quote.questions_to_ask.map((question, index) => ({ id: `q${index}`, label: question, line: question }))
}

function negotiateOptions(quote: QuoteSummaryQuote, quotes: QuoteSummaryQuote[]): Option[] {
  const options: Option[] = []
  const otherTotals = quotes
    .filter((other) => other.label !== quote.label && other.quoted_total !== null)
    .map((other) => other.quoted_total!)
  const lowest = otherTotals.length ? Math.min(...otherTotals) : null

  if (quote.quoted_total !== null && lowest !== null && lowest < quote.quoted_total) {
    options.push({
      id: 'price',
      label: `Ask them to match a lower quote (${money(lowest)} vs their ${money(quote.quoted_total)})`,
      line: `I have another quote for ${money(lowest)} for similar work. Is there any flexibility on your price of ${money(quote.quoted_total)}?`,
    })
  } else {
    options.push({ id: 'price', label: 'Ask if there is any flexibility on price', line: 'Is there any flexibility on the price, for example by adjusting the scope or the timing of the work?' })
  }

  if (quote.deposit_percent !== null && quote.deposit_percent > 25) {
    options.push({
      id: 'deposit',
      label: `Ask for a lower deposit (currently ${quote.deposit_percent}%)`,
      line: `Could the deposit be reduced from ${quote.deposit_percent}% to 25% or less, with the balance paid on completion?`,
    })
  }

  const gaps = quote.scope.filter((item) => item.status === 'missing' || item.status === 'extra_cost').map((item) => item.item.toLowerCase())
  if (gaps.length > 0) {
    options.push({
      id: 'scope',
      label: `Ask for ${gaps.join(', ')} to be included`,
      line: `Could you include ${gaps.join(' and ')} in the quoted price?`,
    })
  }

  options.push({ id: 'staged', label: 'Ask for staged payments tied to completed work', line: 'Would you accept staged payments, each paid when that part of the work is complete?' })
  return options
}

function buildDraft(mode: Mode, quote: QuoteSummaryQuote, jobType: string | null, lines: string[]) {
  const greeting = `Hi ${quote.trader_name ?? 'there'},`
  const job = jobType ? ` for the ${jobType.toLowerCase()}` : ''
  const intro = mode === 'clarify'
    ? `Thanks for your quote${job}. Before I decide, could you confirm the following:`
    : `Thanks for your quote${job}. I'd like to go ahead, but before I commit could we discuss a few points:`
  const numbered = lines.map((line, index) => `${index + 1}. ${line}`).join('\n')
  return `${greeting}\n\n${intro}\n${numbered}\n\nThanks,\n[Your name]`
}

function LockedPreview() {
  return (
    <Paper component="section" aria-labelledby="action-centre-title" variant="outlined" sx={{ borderRadius: '16px', p: { xs: 2, sm: 3 }, bgcolor: tokens.white }}>
      <Stack spacing={2}>
        <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1.5 }}>
          <Stack spacing={0.25}>
            <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>AI Action Centre · QuoteAI</Typography>
            <Typography id="action-centre-title" component="h2" sx={{ fontSize: { xs: 18, sm: 20 }, fontWeight: 750 }}>Ask questions and negotiate by email</Typography>
            <Typography sx={{ color: tokens.body, fontSize: 14 }}>Pick the points that matter, we write the email from your summary, and you send it in one click.</Typography>
          </Stack>
          <Button component={RouterLink} to="/pricing" variant="contained" endIcon={<ArrowRight size={18} />} sx={{ flexShrink: 0 }}>Get QuoteAI</Button>
        </Stack>
        <Box aria-hidden="true" sx={{ position: 'relative', border: `1px solid ${tokens.border}`, borderRadius: '12px', p: 2, overflow: 'hidden' }}>
          <Box sx={{ opacity: 0.4, filter: 'blur(1.5px)', userSelect: 'none' }}>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>Questions for Quote A</Typography>
            <Typography sx={{ fontSize: 14 }}>☑ Is removal of the old unit included?</Typography>
            <Typography sx={{ fontSize: 14 }}>☑ Could the deposit be reduced to 25%?</Typography>
            <Typography sx={{ fontSize: 14, mt: 1.5 }}>Hi there, thanks for your quote. Before I decide, could you confirm…</Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Lock size={16} color={tokens.orangeDark} />
            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>Included with QuoteAI</Typography>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  )
}

export function ActionCentre({ summary, unlocked }: { summary: QuoteSummary; unlocked: boolean }) {
  const quotes = summary.quotes.filter((quote) => quote.is_quote)
  const [activeLabel, setActiveLabel] = useState(quotes[0]?.label ?? '')
  const [mode, setMode] = useState<Mode>('clarify')
  const [deselected, setDeselected] = useState<Set<string>>(new Set())
  const [editedBody, setEditedBody] = useState<string | null>(null)
  const [recipients, setRecipients] = useState<Record<string, string>>({})
  const [subject, setSubject] = useState<string | null>(null)
  const [sent, setSent] = useState<SentMessage[]>([])
  const [copied, setCopied] = useState(false)
  const [touched, setTouched] = useState(false)

  if (!unlocked) return <LockedPreview />
  if (quotes.length === 0) return null

  const quote = quotes.find((item) => item.label === activeLabel) ?? quotes[0]
  const options = mode === 'clarify' ? clarifyOptions(quote) : negotiateOptions(quote, quotes)
  const chosen = options.filter((option) => !deselected.has(option.id))
  const body = editedBody ?? (chosen.length > 0 ? buildDraft(mode, quote, summary.job_type, chosen.map((option) => option.line)) : '')
  const defaultSubject = mode === 'clarify' ? 'A few questions about your quote' : 'Your quote: a few points before I go ahead'
  const to = recipients[quote.label] ?? ''
  const toValid = EMAIL_PATTERN.test(to.trim())
  const quoteSent = sent.filter((message) => message.label === quote.label)

  const resetDraft = () => { setDeselected(new Set()); setEditedBody(null); setSubject(null); setCopied(false) }
  const toggle = (id: string) => {
    setDeselected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setEditedBody(null)
  }
  const setTo = (value: string) => setRecipients((current) => ({ ...current, [quote.label]: value }))
  const copy = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject ?? defaultSubject}\n\n${body}`)
    setCopied(true)
  }
  // Hands the email to the user's own email app; this app sends nothing itself.
  const href = `mailto:${to.trim()}?subject=${encodeURIComponent(subject ?? defaultSubject)}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`
  const openInApp = (event: MouseEvent<HTMLAnchorElement>) => {
    setTouched(true)
    if (!toValid || !body.trim()) {
      event.preventDefault()
      return
    }
    setSent((current) => [...current, { id: current.length + 1, label: quote.label, to: to.trim(), body: body.trim() }])
    setTouched(false)
  }

  return (
    <Paper component="section" aria-labelledby="action-centre-title" variant="outlined" sx={{ borderRadius: '16px', borderWidth: 2, borderColor: tokens.orange, overflow: 'hidden' }}>
      <Box sx={{ p: { xs: 2, sm: 3 }, pb: 0 }}>
        <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>AI Action Centre · QuoteAI</Typography>
        <Typography id="action-centre-title" component="h2" sx={{ fontSize: { xs: 18, sm: 20 }, fontWeight: 750 }}>Ask questions and negotiate by email</Typography>
        <Typography sx={{ color: tokens.body, fontSize: 14, mt: 0.5 }}>Choose a quote, tick the points to raise, then check the email before you send it.</Typography>
        <Tabs
          value={quote.label}
          onChange={(_, value: string) => { setActiveLabel(value); resetDraft() }}
          variant="scrollable"
          aria-label="Quote to message"
          sx={{ mt: 1.5, '& .MuiTab-root': { textTransform: 'none', fontWeight: 650, minHeight: 44 } }}
        >
          {quotes.map((item) => <Tab key={item.label} value={item.label} label={`Quote ${item.label}${item.trader_name ? ` · ${item.trader_name}` : ''}`} />)}
        </Tabs>
      </Box>

      <Box sx={{ borderTop: `1px solid ${tokens.border}`, p: { xs: 2, sm: 3 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 2fr) minmax(0, 3fr)' }, gap: 3 }}>
        <Stack spacing={1.5}>
          <ToggleButtonGroup
            exclusive
            value={mode}
            onChange={(_, value: Mode | null) => { if (value) { setMode(value); resetDraft() } }}
            aria-label="Message type"
            size="small"
          >
            <ToggleButton value="clarify" sx={{ textTransform: 'none', gap: 0.75, flex: 1 }}><CircleHelp size={16} />Clarify</ToggleButton>
            <ToggleButton value="negotiate" sx={{ textTransform: 'none', gap: 0.75, flex: 1 }}><HandCoins size={16} />Negotiate</ToggleButton>
          </ToggleButtonGroup>
          <FormGroup aria-label={mode === 'clarify' ? 'Questions to ask' : 'Points to negotiate'}>
            <Typography component="h3" sx={{ fontSize: 15, fontWeight: 750, mb: 0.5 }}>
              {mode === 'clarify' ? 'Questions to ask' : 'Points to negotiate'}
            </Typography>
            {options.length === 0 && <Typography sx={{ color: tokens.muted, fontSize: 13 }}>No questions were suggested for this quote. Write your own message instead.</Typography>}
            {options.map((option) => (
              <FormControlLabel
                key={option.id}
                control={<Checkbox checked={!deselected.has(option.id)} onChange={() => toggle(option.id)} />}
                label={<Typography sx={{ fontSize: 14, lineHeight: 1.4 }}>{option.label}</Typography>}
                sx={{ alignItems: 'flex-start', my: 0.5, '& .MuiCheckbox-root': { pt: 0.25 } }}
              />
            ))}
          </FormGroup>
          {editedBody !== null && <Typography sx={{ color: tokens.muted, fontSize: 12 }}>Changing these points rewrites the message and replaces your edits.</Typography>}
        </Stack>

        <Stack spacing={1.5}>
          <TextField
            label="Trader's email"
            type="email"
            size="small"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            error={touched && !toValid}
            helperText={touched && !toValid ? 'Enter a valid email address.' : 'Check the quote for their contact details.'}
          />
          <TextField label="Subject" size="small" value={subject ?? defaultSubject} onChange={(event) => setSubject(event.target.value)} />
          <TextField
            label="Message"
            multiline
            minRows={8}
            value={body}
            onChange={(event) => setEditedBody(event.target.value)}
            helperText="Replace [Your name] before sending."
          />
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Button component="a" href={href} onClick={openInApp} variant="contained" startIcon={<Send size={16} />} disabled={!body.trim()}>
              Open in my email app
            </Button>
            <Button variant="outlined" startIcon={<Copy size={16} />} onClick={() => { void copy() }} disabled={!body.trim()}>
              {copied ? 'Copied' : 'Copy message'}
            </Button>
          </Stack>
          <Alert severity="info" sx={{ py: 0 }}>
            This opens your own email app with the email filled in. You press send there, and the trader replies to your inbox.
            If nothing opens, copy the message and send it yourself.
          </Alert>
        </Stack>
      </Box>

      {quoteSent.length > 0 && (
        <Box sx={{ borderTop: `1px solid ${tokens.border}`, p: { xs: 2, sm: 3 }, bgcolor: tokens.cream }}>
          <Typography component="h3" sx={{ fontSize: 15, fontWeight: 750, mb: 1 }}>Emails started for Quote {quote.label}</Typography>
          <Stack spacing={1.25}>
            {quoteSent.map((message) => (
              <Box key={message.id} sx={{ alignSelf: 'flex-end', maxWidth: { xs: '100%', sm: '85%' }, bgcolor: tokens.white, border: `1px solid ${tokens.border}`, borderRadius: '12px 12px 2px 12px', p: 1.5 }}>
                <Typography sx={{ fontSize: 14, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{message.body}</Typography>
                <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 0.75 }}>
                  To {message.to} · Opened in your email app — check it was sent
                </Typography>
              </Box>
            ))}
            <Typography sx={{ fontSize: 13, color: tokens.muted }}>Replies go to your own inbox. This list is not saved when you leave the page.</Typography>
          </Stack>
        </Box>
      )}
    </Paper>
  )
}
