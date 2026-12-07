import { Alert } from '@mui/material'

export function DemoBanner({ children }: { children?: string }) {
  return <Alert severity="info">{children ?? 'Demo only: this screen uses sample data and nothing is saved or sent.'}</Alert>
}
