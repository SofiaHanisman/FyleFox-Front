import { useRef, useState } from 'react'
import { Button, Chip, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { Upload } from 'lucide-react'

import { AppShell } from '../../components/AppShell'
import { PageHeader } from '../../components/PageLayout'
import { tokens } from '../../theme'
import { DemoBanner } from './DemoBanner'

type Kind = 'quote' | 'invoice' | 'receipt' | 'certificate'
interface Doc { id: number; name: string; kind: Kind; added: string }

const seed: Doc[] = [
  { id: 1, name: 'heating-ltd-quote.pdf', kind: 'quote', added: '2 Dec 2026' },
  { id: 2, name: 'gas-safety-certificate.pdf', kind: 'certificate', added: '14 Nov 2026' },
  { id: 3, name: 'builder-invoice.pdf', kind: 'invoice', added: '30 Nov 2026' },
]

export function DocumentsPage() {
  const input = useRef<HTMLInputElement>(null)
  const [docs, setDocs] = useState(seed)
  const [filter, setFilter] = useState<Kind | ''>('')
  const shown = docs.filter((doc) => !filter || doc.kind === filter)

  return (
    <AppShell>
      <Stack spacing={2.5}>
        <PageHeader title="Documents" />
        <DemoBanner>Demo only: added files are listed by name and are not uploaded or stored.</DemoBanner>
        <Stack direction="row" spacing={1.5}>
          <TextField select size="small" label="Type" value={filter} onChange={(event) => setFilter(event.target.value as Kind | '')} sx={{ minWidth: 150 }} slotProps={{ select: { displayEmpty: true } }}>
            <MenuItem value="">All</MenuItem><MenuItem value="quote">Quotes</MenuItem><MenuItem value="invoice">Invoices</MenuItem>
            <MenuItem value="receipt">Receipts</MenuItem><MenuItem value="certificate">Certificates</MenuItem>
          </TextField>
          <Button variant="outlined" startIcon={<Upload size={18} />} onClick={() => input.current?.click()}>Add document</Button>
          <input ref={input} hidden type="file" onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) setDocs((current) => [{ id: current.length + 1, name: file.name, kind: 'receipt', added: 'Today' }, ...current])
            event.target.value = ''
          }} />
        </Stack>
        <Paper variant="outlined" sx={{ borderRadius: '8px' }}>
          {shown.length === 0 && <Typography sx={{ p: 2, color: tokens.muted }}>No documents.</Typography>}
          {shown.map((doc) => (
            <Stack key={doc.id} direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', p: 1.5, borderBottom: `1px solid ${tokens.border}` }}>
              <Typography sx={{ fontSize: 14, overflowWrap: 'anywhere' }}>{doc.name}</Typography>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexShrink: 0 }}>
                <Chip size="small" label={doc.kind} /><Typography sx={{ fontSize: 12, color: tokens.muted }}>{doc.added}</Typography>
              </Stack>
            </Stack>
          ))}
        </Paper>
      </Stack>
    </AppShell>
  )
}
