import type { ReactNode } from 'react'
import { Paper, Stack, Typography } from '@mui/material'

import { tokens } from '../../../theme'

interface SectionCardProps {
  title?: string
  eyebrow?: string
  action?: ReactNode
  /** Orange outline for the card that needs the user's attention. */
  highlight?: boolean
  children: ReactNode
  'aria-label'?: string
}

export function SectionCard({ title, eyebrow, action, highlight, children, ...rest }: SectionCardProps) {
  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label={rest['aria-label'] ?? title}
      sx={{
        p: { xs: 2.25, sm: 2.75 },
        borderRadius: '14px',
        borderWidth: highlight ? 1.5 : 1,
        borderColor: highlight ? tokens.orange : tokens.border,
      }}
    >
      <Stack spacing={1.5}>
        {(title || eyebrow || action) && (
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Stack spacing={0.5}>
              {eyebrow && (
                <Typography variant="overline" component="p" sx={{ fontSize: 12 }}>
                  {eyebrow}
                </Typography>
              )}
              {title && (
                <Typography component="h2" sx={{ fontSize: 18, fontWeight: 700 }}>
                  {title}
                </Typography>
              )}
            </Stack>
            {action}
          </Stack>
        )}
        {children}
      </Stack>
    </Paper>
  )
}

/** Divided list rows used by the changes and reminders cards. */
export function RowList({ rows }: { rows: { id: string; label: ReactNode; value: ReactNode }[] }) {
  return (
    <Stack component="ul" sx={{ listStyle: 'none', m: 0, p: 0, fontSize: 14 }}>
      {rows.map((row, i) => (
        <Stack
          component="li"
          key={row.id}
          direction="row"
          spacing={1}
          sx={{
            justifyContent: 'space-between',
            py: 1.25,
            borderBottom: i < rows.length - 1 ? `1px solid ${tokens.orangeSoft}` : 0,
          }}
        >
          <span>{row.label}</span>
          {row.value}
        </Stack>
      ))}
    </Stack>
  )
}
