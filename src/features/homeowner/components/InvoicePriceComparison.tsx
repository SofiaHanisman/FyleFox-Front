import { useState } from 'react'
import { Alert, Box, Button, Checkbox, FormControlLabel, Link, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { ChartNoAxesCombined, ExternalLink } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { formatDate } from '../../../lib/format'
import { tokens } from '../../../theme'
import type { InvoicePriceReference, InvoiceReview } from '../api'
import { useProjectActions } from '../hooks'

const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 2 })
const formatMoney = (pence: number) => money.format(pence / 100)
const REFERENCE_LABELS = {
  gas_combi_replacement: 'Gas combi boiler replacement',
  standard_bathroom_renovation: 'Standard bathroom renovation',
}
const REFERENCE_SCOPES = {
  gas_combi_replacement: 'Like-for-like replacement in the same location, supply and installation.',
  standard_bathroom_renovation: 'Complete low/medium-end renovation, including materials and installation.',
}

export function InvoicePriceComparison({ projectId, review }: { projectId: string; review: InvoiceReview }) {
  const check = review.analysis.price_check
  const initialReference = review.analysis.price_reference ?? check?.reference
  const [reference, setReference] = useState<InvoicePriceReference | ''>(initialReference && initialReference !== 'unsupported' ? initialReference : '')
  const [scopeMatches, setScopeMatches] = useState(review.analysis.price_scope_matches ?? false)
  const { priceCheck } = useProjectActions(projectId)
  const hasRange = check?.low_pence != null && check.high_pence != null && check.average_pence != null
  const chartLow = hasRange ? Math.min(check.low_pence!, check.comparison_total_pence ?? check.low_pence!) : 0
  const chartHigh = hasRange ? Math.max(check.high_pence!, check.comparison_total_pence ?? check.high_pence!, chartLow + 1) : 1
  const position = (pence: number) => `${Math.max(2, Math.min(98, (pence - chartLow) / (chartHigh - chartLow) * 100))}%`

  return (
    <Box component="section" aria-label="UK price check" sx={{ borderBlock: `1px solid ${tokens.border}`, py: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography component="h3" sx={{ fontSize: 16, fontWeight: 750 }}>UK price check</Typography>
          <Typography sx={{ fontSize: 11, fontWeight: 600, color: tokens.muted }}>Guide comparison</Typography>
        </Stack>
        {hasRange && check && (
          <>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
              Published UK range: {formatMoney(check.low_pence!)} - {formatMoney(check.high_pence!)}
            </Typography>
            <Stack direction="row" sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ fontSize: 12, color: tokens.muted }}>Published guide average</Typography>
              <Typography sx={{ fontSize: 22, fontWeight: 750, color: tokens.ink }}>{formatMoney(check.average_pence!)}</Typography>
            </Stack>
            <Typography sx={{ fontSize: 12, color: tokens.body }}>{check.scope}</Typography>
            <Box>
              {check.comparison_total_pence !== null && (
                <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700 }}>Full invoice total</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{formatMoney(check.comparison_total_pence)}</Typography>
                </Stack>
              )}
              <Box role="img" aria-label={`UK guide range ${formatMoney(check.low_pence!)} to ${formatMoney(check.high_pence!)}, guide average ${formatMoney(check.average_pence!)}${check.comparison_total_pence !== null ? `, full invoice total ${formatMoney(check.comparison_total_pence)}` : ', invoice not comparable'}`}
                sx={{ position: 'relative', height: 12, borderRadius: '6px', background: 'linear-gradient(90deg, #32a66a 0%, #f1c84b 50%, #db554b 100%)', my: 1.5 }}>
                <Box sx={{ position: 'absolute', left: position(check.average_pence!), top: -4, height: 20, borderLeft: `2px dashed ${tokens.ink}` }} />
                {check.comparison_total_pence !== null && (
                  <Box sx={{ position: 'absolute', top: '50%', left: position(check.comparison_total_pence), transform: 'translate(-50%, -50%)', width: 16, height: 16, borderRadius: '50%', bgcolor: tokens.ink, border: '2px solid white', boxShadow: '0 0 0 1px rgba(0,0,0,0.2)' }} />
                )}
              </Box>
              <Stack direction="row" sx={{ justifyContent: 'space-between', fontSize: 11, color: tokens.muted }}>
                <span>{formatMoney(chartLow)}</span><span>{formatMoney(chartHigh)}</span>
              </Stack>
              <Stack direction="row" spacing={2} sx={{ mt: 1, flexWrap: 'wrap', rowGap: 0.5 }}>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: tokens.ink }} />
                  <Typography sx={{ fontSize: 11, color: tokens.muted }}>Invoice</Typography>
                </Stack>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                  <Box sx={{ height: 12, borderLeft: `2px dashed ${tokens.ink}` }} />
                  <Typography sx={{ fontSize: 11, color: tokens.muted }}>Guide average</Typography>
                </Stack>
              </Stack>
            </Box>
            {check.difference_percent !== null && (
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                {check.difference_percent === 0 ? 'Same as the published guide average' : `${Math.abs(check.difference_percent)}% ${check.difference_percent > 0 ? 'above' : 'below'} the published guide average`}
                <Typography component="span" sx={{ fontSize: 11, fontWeight: 400, color: tokens.muted }}> (unadjusted for VAT and region)</Typography>
              </Typography>
            )}
            <Link href={check.source_url ?? undefined} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, alignSelf: 'flex-start', fontSize: 12 }}>
              {check.source_name}<ExternalLink size={13} />
            </Link>
            <Typography sx={{ fontSize: 11, color: tokens.muted }}>
              Source updated {check.source_updated}{check.checked_on ? ` · checked ${formatDate(check.checked_on)}` : ''}
            </Typography>
          </>
        )}
        <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: 12 } }}>
          {check?.note ?? 'No matching UK cost reference is available. Select a reference only if it matches the work.'}
        </Alert>
        <TextField label="UK reference" select size="small" fullWidth value={reference} disabled={priceCheck.isPending}
          onChange={(event) => { setReference(event.target.value as InvoicePriceReference); setScopeMatches(false) }}>
          <MenuItem value="">Select comparable work</MenuItem>
          {Object.entries(REFERENCE_LABELS).map(([value, label]) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
        </TextField>
        {reference && <Typography sx={{ fontSize: 12, color: tokens.muted }}>{REFERENCE_SCOPES[reference]}</Typography>}
        <FormControlLabel sx={{ m: 0, alignItems: 'flex-start', '& .MuiFormControlLabel-label': { fontSize: 12, pt: 1 } }}
          control={<Checkbox checked={scopeMatches} disabled={!reference || priceCheck.isPending} onChange={(event) => setScopeMatches(event.target.checked)} size="small" />}
          label="The work matches this reference scope" />
        {priceCheck.isError && <Alert severity="error">{getErrorMessage(priceCheck.error)}</Alert>}
        <Button variant="outlined" startIcon={<ChartNoAxesCombined size={18} />} disabled={!reference || !scopeMatches || priceCheck.isPending}
          onClick={() => { if (reference) priceCheck.mutate({ invoiceId: review.id, request: { reference, scope_matches: scopeMatches } }) }}>
          {priceCheck.isPending ? 'Comparing...' : 'Compare with UK guide'}
        </Button>
      </Stack>
    </Box>
  )
}