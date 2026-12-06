import { Typography } from '@mui/material'

import { tokens } from '../../../theme'
import { SectionCard } from './SectionCard'

export function MessagesCard() {
  return (
    <SectionCard title="Messages">
      <Typography sx={{ fontSize: 14, color: tokens.muted }}>No chats</Typography>
    </SectionCard>
  )
}
