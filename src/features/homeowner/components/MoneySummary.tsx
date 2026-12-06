import { Box, Paper, Typography } from '@mui/material'

import { formatPence, formatSignedPence } from '../../../lib/format'
import { tokens } from '../../../theme'
import { outstandingPence, type Project } from '../api'

export function MoneySummary({ project }: { project: Project }) {
  const changesTotal = project.changes.reduce((sum, c) => sum + c.amountPence, 0)
  const outstanding = outstandingPence(project)
  const stats = [
    { label: 'Accepted quote', value: project.acceptedQuotePence === null ? 'Not recorded' : formatPence(project.acceptedQuotePence) },
    { label: 'Agreed changes', value: formatSignedPence(changesTotal) },
    { label: 'Paid so far', value: formatPence(project.paidPence) },
    { label: 'You should still owe', value: outstanding === null ? 'Not known' : formatPence(outstanding), highlight: true },
  ]

  return (
    <Box
      component="dl"
      sx={{ m: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 2 }}
    >
      {stats.map((s) => (
        <Paper
          key={s.label}
          variant="outlined"
          sx={{
            p: 2.25,
            borderRadius: '12px',
            borderWidth: s.highlight ? 2 : 1,
            borderColor: s.highlight ? tokens.orange : tokens.border,
            bgcolor: s.highlight ? tokens.cream : tokens.white,
          }}
        >
          <Typography component="dt" sx={{ fontSize: 13, color: tokens.muted }}>
            {s.label}
          </Typography>
          <Typography
            component="dd"
            sx={{ m: 0, fontSize: 26, fontWeight: 700, color: s.highlight ? tokens.orangeDark : tokens.ink }}
          >
            {s.value}
          </Typography>
        </Paper>
      ))}
    </Box>
  )
}
