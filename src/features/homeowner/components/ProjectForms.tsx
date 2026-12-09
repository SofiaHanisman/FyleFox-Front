import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { Play, Plus, Save } from 'lucide-react'

import { ProjectPassGate } from './ProjectPassGate'
import { AppShell } from '../../../components/AppShell'
import { getErrorMessage } from '../../../lib/api'
import type { AgreedChange, PaymentCreate, Project } from '../api'
import { useCreateProject, useProjectActions } from '../hooks'

function penceFromInput(value: FormDataEntryValue | null): number {
  const text = String(value ?? '')
  if (!/^-?\d+(\.\d{1,2})?$/.test(text)) throw new Error('Enter an amount with at most two decimal places.')
  const amount = Math.round(Number(text) * 100)
  if (!Number.isSafeInteger(amount) || Math.abs(amount) > 2_147_483_647) throw new Error('Amount is too large.')
  return amount
}

const dateFieldProps = { slotProps: { inputLabel: { shrink: true } } } as const
const today = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function ProjectCreateForm({ properties, onCreated, title = 'Start a project' }: {
  properties?: { id: string; address: string }[]; onCreated?: (project: Project) => void; title?: string | null
} = {}) {
  const mutation = useCreateProject()
  const navigate = useNavigate()
  const [propertyId, setPropertyId] = useState(properties?.[0]?.id ?? '')
  const [validationError, setValidationError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setValidationError('')
    try {
      mutation.mutate({
        propertyId: propertyId || undefined,
        title: String(form.get('title')), location: properties?.find((property) => property.id === propertyId)?.address ?? String(form.get('location')), traderName: String(form.get('traderName')),
        quoteScope: String(form.get('quoteScope')), acceptedQuotePence: penceFromInput(form.get('amount')),
        startedOn: String(form.get('startedOn')) || null, completionDueOn: String(form.get('completionDueOn')) || null,
      }, { onSuccess: (project) => onCreated ? onCreated(project) : navigate('/overview') })
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Check the amount.')
    }
  }
  return (
    <Stack component="form" spacing={2} onSubmit={submit} sx={{ maxWidth: 620 }}>
      {title && <Typography variant="h1">{title}</Typography>}
      {validationError && <Alert severity="error">{validationError}</Alert>}
      {mutation.isError && <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>}
      <TextField label="Project title" name="title" required slotProps={{ htmlInput: { maxLength: 200 } }} />
      {properties && properties.length > 0 && (
        <TextField label="Property" select value={propertyId} onChange={(event) => setPropertyId(event.target.value)}>
          {properties.map((property) => <MenuItem key={property.id} value={property.id}>{property.address}</MenuItem>)}
          <MenuItem value="">New property</MenuItem>
        </TextField>
      )}
      {!propertyId && <TextField label="Property address" name="location" required />}
      <TextField label="Trader name" name="traderName" required />
      <TextField label="Accepted quote scope" name="quoteScope" required multiline minRows={4} />
      <TextField label="Accepted quote total (GBP, including VAT)" name="amount" type="number" required
        slotProps={{ htmlInput: { min: 0, step: '0.01' } }} />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Start date" name="startedOn" type="date" fullWidth {...dateFieldProps} />
        <TextField label="Completion due" name="completionDueOn" type="date" fullWidth {...dateFieldProps} />
      </Stack>
      <Button type="submit" variant="contained" startIcon={<Plus size={18} />} disabled={mutation.isPending}>
        {mutation.isPending ? 'Saving...' : 'Create project'}
      </Button>
    </Stack>
  )
}

export function ProjectCreatePage() {
  return <ProjectPassGate feature="Project tracking" shell><AppShell><ProjectCreateForm /></AppShell></ProjectPassGate>
}

export function StartWorkButton({ projectId }: { projectId: string }) {
  const { start } = useProjectActions(projectId)
  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <Button variant="outlined" startIcon={<Play size={18} />} disabled={start.isPending} onClick={() => start.mutate()}>
        {start.isPending ? 'Saving...' : 'Work started'}
      </Button>
      {start.isError && <Alert severity="error">{getErrorMessage(start.error)}</Alert>}
    </Stack>
  )
}

export function ProjectEntryDialog({ projectId, mode, onClose }: {
  projectId: string; mode: 'change' | 'payment' | null; onClose: () => void
}) {
  const actions = useProjectActions(projectId)
  const [validationError, setValidationError] = useState('')
  const mutation = mode === 'change' ? actions.change : actions.payment
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setValidationError('')
    try {
      const amountPence = penceFromInput(form.get('amount'))
      if (mode === 'change') {
        actions.change.mutate({ description: String(form.get('description')), amountPence,
          agreedVia: String(form.get('via')) as AgreedChange['agreedVia'], agreedOn: String(form.get('date')) }, { onSuccess: onClose })
      } else {
        actions.payment.mutate({ amountPence, kind: String(form.get('kind')) as PaymentCreate['kind'],
          paidOn: String(form.get('date')) }, { onSuccess: onClose })
      }
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Check the amount.')
    }
  }
  return (
    <Dialog open={mode !== null} onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit} key={mode}>
        <DialogTitle>{mode === 'change' ? 'Log an agreed change' : 'Record a payment'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {validationError && <Alert severity="error">{validationError}</Alert>}
            {mutation.isError && <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>}
            {mode === 'change' && <TextField label="Description" name="description" required multiline minRows={2} />}
            <TextField label={mode === 'change' ? 'Amount (GBP, negative for a reduction)' : 'Amount paid (GBP)'} name="amount"
              type="number" required slotProps={{ htmlInput: { step: '0.01', ...(mode === 'payment' ? { min: '0.01' } : {}) } }} />
            {mode === 'change' ? (
              <TextField label="Agreed via" name="via" select defaultValue="email">
                <MenuItem value="email">Email</MenuItem><MenuItem value="text">Text</MenuItem>
                <MenuItem value="call">Phone</MenuItem><MenuItem value="in_app">Message</MenuItem>
              </TextField>
            ) : (
              <TextField label="Payment type" name="kind" select defaultValue="deposit">
                <MenuItem value="deposit">Deposit</MenuItem><MenuItem value="stage">Stage payment</MenuItem>
                <MenuItem value="final">Final payment</MenuItem><MenuItem value="other">Other</MenuItem>
              </TextField>
            )}
            <TextField label={mode === 'change' ? 'Date agreed' : 'Date paid'} name="date" type="date" required defaultValue={today()} {...dateFieldProps} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}