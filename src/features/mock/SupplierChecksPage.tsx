import { useState } from 'react'
import { Button, Chip, LinearProgress, Paper, Stack, Typography } from '@mui/material'

import { AppShell } from '../../components/AppShell'
import { tokens } from '../../theme'
import { DemoBanner } from './DemoBanner'

type Outcome = 'open' | 'approved' | 'queried'
interface Exception {
  id: number
  supplier: string
  invoice: string
  po: string
  flag: string
  explanation: string
  outcome: Outcome
}

const seed: Exception[] = [
  { id: 1, supplier: 'Northside Timber Ltd', invoice: 'INV-2041', po: 'PO-118', flag: 'Quantity mismatch',
    explanation: 'Ordered 100 units on PO-118 and invoiced 100, but the delivery note shows 90 received.', outcome: 'open' },
  { id: 2, supplier: 'Brightline Cleaning', invoice: 'INV-7730', po: 'PO-131', flag: 'Possible duplicate',
    explanation: 'Same supplier, amount (£480.00) and date as INV-7729, received by email two days earlier.', outcome: 'open' },
  { id: 3, supplier: 'Calder Packaging', invoice: 'INV-0912', po: 'PO-122', flag: 'Credit note not applied',
    explanation: 'CN-044 (£120.00) is on file for this PO but the invoice total does not reflect it.', outcome: 'open' },
]

const matched = [
  { supplier: 'Harbour Electrical', invoice: 'INV-5521', po: 'PO-109', total: '£1,260.00' },
  { supplier: 'Pennine Stationery', invoice: 'INV-3308', po: 'PO-114', total: '£212.40' },
]

export function SupplierChecksPage() {
  const [items, setItems] = useState(seed)
  const used = 62
  const allowance = 150
  const record = (id: number, outcome: Outcome) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, outcome } : item)))

  return (
    <AppShell>
      <Stack spacing={2.5}>
        <Typography variant="h1">Supplier document checks</Typography>
        <DemoBanner>Demo only: sample business documents show the planned invoice, purchase order and credit note matching. Nothing is saved.</DemoBanner>

        <Paper variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
          <Stack spacing={1}>
            <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
              <Typography sx={{ fontWeight: 700 }}>Starter plan, £39/month</Typography>
              <Typography sx={{ color: tokens.muted, fontSize: 14 }}>{used} of {allowance} documents this month</Typography>
            </Stack>
            <LinearProgress variant="determinate" value={(used / allowance) * 100} aria-label="Documents used this month" />
            <Typography sx={{ color: tokens.muted, fontSize: 12 }}>Documents above the allowance are charged at £0.09 each. 12-month retention.</Typography>
          </Stack>
        </Paper>

        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>Exceptions queue</Typography>
        {items.map((item) => (
          <Paper key={item.id} variant="outlined" sx={{ p: 2, borderRadius: '8px' }}>
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <Typography sx={{ fontWeight: 700 }}>{item.supplier}</Typography>
                <Chip size="small" color="warning" label={item.flag} />
                {item.outcome !== 'open' && <Chip size="small" color={item.outcome === 'approved' ? 'success' : 'default'} label={item.outcome === 'approved' ? 'Approved by you' : 'Queried with supplier'} />}
              </Stack>
              <Typography sx={{ fontSize: 13, color: tokens.muted }}>{item.invoice} matched to {item.po}</Typography>
              <Typography sx={{ fontSize: 14 }}>{item.explanation}</Typography>
              <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" disabled={item.outcome !== 'open'} onClick={() => record(item.id, 'approved')}>Approve anyway</Button>
                <Button size="small" variant="outlined" disabled={item.outcome !== 'open'} onClick={() => record(item.id, 'queried')}>Query supplier</Button>
              </Stack>
            </Stack>
          </Paper>
        ))}

        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>Matched with no issues</Typography>
        <Paper variant="outlined" sx={{ borderRadius: '8px' }}>
          {matched.map((row) => (
            <Stack key={row.invoice} direction="row" sx={{ justifyContent: 'space-between', p: 1.5, borderBottom: `1px solid ${tokens.border}` }}>
              <Typography sx={{ fontSize: 14 }}>{row.supplier} · {row.invoice} / {row.po}</Typography>
              <Typography sx={{ fontSize: 14 }}>{row.total}</Typography>
            </Stack>
          ))}
        </Paper>
        <Typography sx={{ color: tokens.muted, fontSize: 12 }}>FylFox flags items for review. You decide what to approve or pay.</Typography>
      </Stack>
    </AppShell>
  )
}
