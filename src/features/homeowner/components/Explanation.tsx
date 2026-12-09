import { useState } from 'react'
import { Box, Button, Collapse, Stack, Typography } from '@mui/material'
import { Bot, Calculator, ChevronDown, ChevronUp, UserCheck } from 'lucide-react'

import { tokens } from '../../../theme'

export interface ExplanationSection {
  label: string
  /** Who made this part of the decision, so users know how much to trust it. */
  source: 'ai' | 'calculated' | 'you'
  lines: string[]
}

const SOURCES = {
  ai: { icon: Bot, text: 'AI judgement', color: '#6D28D9' },
  calculated: { icon: Calculator, text: 'Calculated', color: '#0F766E' },
  you: { icon: UserCheck, text: 'Your input', color: '#166534' },
} as const

/** Collapsed "Why?" panel explaining how a result was reached and which parts came from AI. */
export function Explanation({ sections }: { sections: ExplanationSection[] }) {
  const [open, setOpen] = useState(false)
  if (!sections.length) return null
  return (
    <Box>
      <Button size="small" onClick={() => setOpen((value) => !value)} aria-expanded={open}
        endIcon={open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        sx={{ px: 0.5, py: 0, minHeight: 0, fontSize: 12, fontWeight: 600 }}>
        Why?
      </Button>
      <Collapse in={open} unmountOnExit>
        <Stack spacing={1} sx={{ mt: 0.5, pl: 1.25, borderLeft: `2px solid ${tokens.border}` }}>
          {sections.map((section) => {
            const source = SOURCES[section.source]
            const Icon = source.icon
            return (
              <Box key={section.label}>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{section.label}</Typography>
                  <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center', color: source.color }}>
                    <Icon size={12} />
                    <Typography sx={{ fontSize: 10, fontWeight: 700 }}>{source.text}</Typography>
                  </Stack>
                </Stack>
                {section.lines.map((line, index) => (
                  <Typography key={index} sx={{ fontSize: 12, color: tokens.body, overflowWrap: 'anywhere' }}>{line}</Typography>
                ))}
              </Box>
            )
          })}
        </Stack>
      </Collapse>
    </Box>
  )
}
