import { type FormEvent } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField } from '@mui/material'
import { Building2 } from 'lucide-react'

import { getErrorMessage } from '../../../lib/api'
import { useCreateProperty } from '../hooks'

export function PropertyDialog({ onClose }: { onClose: () => void }) {
  const mutation = useCreateProperty()
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const bedrooms = String(form.get('bedrooms') ?? '')
    mutation.mutate({
      addressLine1: String(form.get('addressLine1')), town: String(form.get('town')) || null,
      postcode: String(form.get('postcode')) || null, propertyType: String(form.get('propertyType')) || null,
      bedrooms: bedrooms === '' ? null : Number(bedrooms),
    }, { onSuccess: onClose })
  }
  return (
    <Dialog open onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={submit}>
        <DialogTitle>Add a rental property</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {mutation.isError && <Alert severity="error">{getErrorMessage(mutation.error)}</Alert>}
            <TextField label="Property address" name="addressLine1" required slotProps={{ htmlInput: { maxLength: 300 } }} />
            <TextField label="Town or city" name="town" />
            <TextField label="Postcode" name="postcode" />
            <TextField label="Property type" name="propertyType" select defaultValue="">
              <MenuItem value="">Not set</MenuItem><MenuItem value="Flat">Flat</MenuItem>
              <MenuItem value="Terraced house">Terraced house</MenuItem><MenuItem value="Semi-detached house">Semi-detached house</MenuItem>
              <MenuItem value="Detached house">Detached house</MenuItem><MenuItem value="Other">Other</MenuItem>
            </TextField>
            <TextField label="Bedrooms" name="bedrooms" type="number" slotProps={{ htmlInput: { min: 0, max: 100, step: 1 } }} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
          <Button type="submit" variant="contained" startIcon={<Building2 size={18} />} disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving...' : 'Add property'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}