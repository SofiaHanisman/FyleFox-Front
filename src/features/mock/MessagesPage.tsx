import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { Alert, Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'

import { AppShell } from '../../components/AppShell'
import { PageHeader } from '../../components/PageLayout'
import { tokens } from '../../theme'
import { usePlan } from '../plans/hooks'
import { DemoBanner } from './DemoBanner'

type Channel = 'in_app' | 'email'
interface Message { id: number; from: 'you' | 'trader'; channel: Channel; body: string; when: string }
interface Thread { id: string; trader: string; subject: string; messages: Message[] }

const seed: Thread[] = [
  { id: 'heating', trader: 'Heating Ltd', subject: 'Boiler replacement quote', messages: [
    { id: 1, from: 'you', channel: 'email', body: 'Could you confirm whether removal of the old boiler is included?', when: '2 Dec' },
    { id: 2, from: 'trader', channel: 'email', body: 'Yes, removal and disposal are included in the quoted price.', when: '3 Dec' },
  ] },
  { id: 'bathrooms', trader: 'A. Builder', subject: 'Bathroom renovation', messages: [] },
]

const drafts = {
  clarification: (trader: string, subject: string) =>
    `Hi ${trader},\n\nThanks for your quote for ${subject}. Before I decide, could you confirm:\n1. Is VAT included in the total?\n2. What warranty applies to the work and the parts?\n3. What deposit is required, and when is the balance due?\n\nThanks`,
  negotiation: (trader: string, subject: string) =>
    `Hi ${trader},\n\nI would like to go ahead with ${subject}, but the total is higher than other quotes I have compared. Is there any flexibility on the price, for example by adjusting the scope or payment timing?\n\nThanks`,
}

export function MessagesPage() {
  const { data: plan } = usePlan()
  const aiEnabled = !!plan?.entitlements.quoteAi
  const [threads, setThreads] = useState(seed)
  const [activeId, setActiveId] = useState(seed[0].id)
  const [body, setBody] = useState('')
  const [channel, setChannel] = useState<Channel>('in_app')
  const thread = threads.find((item) => item.id === activeId) ?? threads[0]

  const send = () => {
    const text = body.trim()
    if (!text) return
    setThreads((current) => current.map((item) => item.id === thread.id
      ? { ...item, messages: [...item.messages, { id: item.messages.length + 1, from: 'you', channel, body: text, when: 'Just now' }] } : item))
    setBody('')
  }

  return (
    <AppShell>
      <Stack spacing={2.5}>
<<<<<<< HEAD
        <Typography variant="h1">Messages</Typography>
        <DemoBanner>Demo only: messages are not sent by email, and drafts are templates rather than live AI.</DemoBanner>
=======
        <PageHeader title="Messages" />
        <DemoBanner>Demo only: messages are not sent by email or SMS, and drafts are templates rather than live AI.</DemoBanner>
>>>>>>> b0e924c3e0c057946fd7a9d0737f02587d68adf5
        {!aiEnabled && <Alert severity="warning" action={<Button component={RouterLink} to="/plans" color="inherit" size="small">View plans</Button>}>AI drafts and sending need QuoteAI or a higher plan.</Alert>}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '260px 1fr' }, gap: 2 }}>
          <Paper variant="outlined" sx={{ borderRadius: '8px', overflow: 'hidden' }}>
            {threads.map((item) => (
              <Button key={item.id} fullWidth onClick={() => setActiveId(item.id)} sx={{ justifyContent: 'flex-start', textAlign: 'left', borderRadius: 0, bgcolor: item.id === thread.id ? tokens.orangeSoft : 'transparent', color: tokens.ink, flexDirection: 'column', alignItems: 'flex-start' }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{item.trader}</Typography>
                <Typography sx={{ fontSize: 12, color: tokens.muted }}>{item.subject}</Typography>
              </Button>
            ))}
          </Paper>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
            <Typography component="h2" sx={{ fontWeight: 750, mb: 1.5 }}>{thread.trader} · {thread.subject}</Typography>
            <Stack spacing={1} sx={{ mb: 2, minHeight: 120 }}>
              {thread.messages.length === 0 && <Typography sx={{ color: tokens.muted, fontSize: 14 }}>No messages yet.</Typography>}
              {thread.messages.map((message) => (
                <Box key={message.id} sx={{ alignSelf: message.from === 'you' ? 'flex-end' : 'flex-start', maxWidth: '85%', p: 1.25, borderRadius: '8px', bgcolor: message.from === 'you' ? tokens.orangeSoft : '#F5F5F4' }}>
                  <Typography sx={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{message.body}</Typography>
                  <Typography sx={{ fontSize: 11, color: tokens.muted }}>{message.from === 'you' ? 'You' : thread.trader} · {message.channel.replace('_', '-')} · {message.when}</Typography>
                </Box>
              ))}
            </Stack>
            <Stack spacing={1.5}>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                <Button size="small" variant="outlined" disabled={!aiEnabled} onClick={() => setBody(drafts.clarification(thread.trader, thread.subject))}>Draft clarification</Button>
                <Button size="small" variant="outlined" disabled={!aiEnabled} onClick={() => setBody(drafts.negotiation(thread.trader, thread.subject))}>Draft negotiation</Button>
              </Stack>
              <TextField label="Message" multiline minRows={4} value={body} onChange={(event) => setBody(event.target.value)} disabled={!aiEnabled} />
              <Stack direction="row" spacing={1.5}>
                <TextField select size="small" label="Send via" value={channel} onChange={(event) => setChannel(event.target.value as Channel)} sx={{ minWidth: 130 }} disabled={!aiEnabled}>
                  <MenuItem value="in_app">In-app</MenuItem><MenuItem value="email">Email</MenuItem>
                </TextField>
                <Button variant="contained" onClick={send} disabled={!aiEnabled || !body.trim()}>Send (demo)</Button>
              </Stack>
            </Stack>
          </Paper>
        </Box>
      </Stack>
    </AppShell>
  )
}
