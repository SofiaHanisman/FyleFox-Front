import { useState, type FormEvent } from 'react'
import { Box, Button, Stack, TextField, Typography } from '@mui/material'

import { tokens } from '../../../theme'
import type { Message } from '../api'
import { SectionCard } from './SectionCard'

interface MessagesCardProps {
  traderName: string
  messages: Message[]
}

export function MessagesCard({ traderName, messages: initial }: MessagesCardProps) {
  // Local only until the messages API exists.
  const [messages, setMessages] = useState(initial)
  const [draft, setDraft] = useState('')

  const handleSend = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body) return
    setMessages((m) => [...m, { id: crypto.randomUUID(), direction: 'outbound', body, sentAt: new Date().toISOString() }])
    setDraft('')
  }

  return (
    <SectionCard title={`Messages with ${traderName}`}>
      <Stack component="ol" spacing={1.25} aria-label="Conversation" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {messages.map((m) => {
          const mine = m.direction === 'outbound'
          return (
            <Box
              component="li"
              key={m.id}
              sx={{
                alignSelf: mine ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                px: 1.5,
                py: 1.25,
                fontSize: 14,
                lineHeight: 1.45,
                borderRadius: mine ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                bgcolor: mine ? tokens.orange : tokens.orangeSoft,
                color: mine ? tokens.white : tokens.ink,
              }}
            >
              <Box component="span" sx={{ position: 'absolute', left: -9999 }}>
                {mine ? 'You: ' : `${traderName}: `}
              </Box>
              {m.body}
            </Box>
          )
        })}
      </Stack>
      <Typography sx={{ fontSize: 12, color: tokens.muted }}>New price detected — accepted quote updated.</Typography>
      <Stack component="form" direction="row" spacing={1} onSubmit={handleSend}>
        <TextField
          size="small"
          fullWidth
          placeholder="Write a reply…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          slotProps={{ htmlInput: { 'aria-label': 'Reply' } }}
          sx={{ '& .MuiInputBase-root': { minHeight: 48 } }}
        />
        <Button type="submit" variant="contained" disabled={!draft.trim()}>
          Send
        </Button>
      </Stack>
    </SectionCard>
  )
}
