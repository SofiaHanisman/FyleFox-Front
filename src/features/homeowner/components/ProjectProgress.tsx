import { Box } from '@mui/material'

import { tokens } from '../../../theme'
import { PROJECT_STAGES, type ProjectStage } from '../api'

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function ProjectProgress({ stage }: { stage: ProjectStage }) {
  const current = PROJECT_STAGES.findIndex((s) => s.id === stage)

  return (
    <Box
      component="ol"
      aria-label="Job progress"
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fit, minmax(150px, 1fr))' },
        gap: 1,
      }}
    >
      {PROJECT_STAGES.map((s, i) => {
        const done = i < current
        const active = i === current
        return (
          <Box
            component="li"
            key={s.id}
            aria-current={active ? 'step' : undefined}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1.75,
              py: 1.5,
              borderRadius: '10px',
              fontSize: 14,
              fontWeight: done || active ? 600 : 400,
              bgcolor: done ? tokens.orange : tokens.white,
              color: done ? tokens.white : active ? tokens.orangeDark : tokens.muted,
              border: done ? 0 : active ? `1.5px solid ${tokens.orange}` : `1px solid ${tokens.border}`,
            }}
          >
            {done && <CheckIcon />}
            {s.label}
            {done && <Box component="span" sx={{ position: 'absolute', left: -9999 }}>(done)</Box>}
          </Box>
        )
      })}
    </Box>
  )
}
