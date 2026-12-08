import { LinearProgress, Stack, Typography } from '@mui/material'

import { formatDate, formatPenceExact } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { Usage } from '../api'

export function UsageMeter({ usage }: { usage: Usage }) {
  const share = Math.min(100, (usage.documentsUsed / Math.max(1, usage.allowance)) * 100)
  return (
    <Stack spacing={1}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
        <Typography sx={{ fontWeight: 700 }}>{usage.planName}</Typography>
        <Typography sx={{ color: tokens.muted, fontSize: 14 }}>
          {usage.documentsUsed} of {usage.allowance} documents {usage.trial ? 'in the trial' : 'this month'}
        </Typography>
      </Stack>
      <LinearProgress variant="determinate" value={share} color={share >= 100 ? 'warning' : 'primary'} aria-label="Documents used" sx={{ height: 8, borderRadius: 4 }} />
      <Typography sx={{ color: tokens.muted, fontSize: 12 }}>
        {usage.trial
          ? `Trial ends ${usage.trialEndsAt ? formatDate(usage.trialEndsAt) : 'soon'}. Uploads stop at ${usage.trialLimit} documents.`
          : usage.overageDocuments > 0
            ? `${usage.overageDocuments} documents over the allowance: ${formatPenceExact(usage.overagePence)} overage at £0.09 each (not charged in this prototype).`
            : `Resets after ${formatDate(usage.periodEnd)}. Documents above the allowance are £0.09 each.`}
      </Typography>
    </Stack>
  )
}
