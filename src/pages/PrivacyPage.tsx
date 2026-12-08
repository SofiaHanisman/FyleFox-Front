import { Link as RouterLink } from 'react-router'
import { Box, Button, Container, Stack, Typography } from '@mui/material'

import { Logo } from '../features/auth/components/AuthLayout'
import { tokens } from '../theme'

const sections: [string, string[]][] = [
  ['Our role', [
    'FylFox processes supplier documents on behalf of each business customer. The customer is the controller; FylFox is the processor and does not use the documents for any other purpose.',
    'FylFox is not a system of record. Customers keep their own accounting records; FylFox helps check documents before they are approved.',
  ]],
  ['Agreement before upload', [
    'A workspace admin accepts the data processing agreement before any supplier document is uploaded. The acceptance, who accepted it and when are recorded in the workspace.',
  ]],
  ['Where data is kept', [
    'Data is hosted in the UK or EU. The exact region for this deployment is shown in each workspace under Workspace settings.',
    'Connections are made over HTTPS in production. Encryption at rest depends on the hosting provider and is to be confirmed before launch.',
  ]],
  ['Retention', [
    'Documents and their original files are deleted after the plan’s retention period: 12 months on Starter, 24 months on Growth and 6 years on Business. Admins can choose a shorter period.',
  ]],
  ['Access', [
    'Only people invited to a workspace can see its documents. Business plan admins can give people admin, reviewer or viewer roles, and every key action is written to an audit log.',
  ]],
  ['Sub-processors', [
    'A database host and file storage provider, and an AI provider for reading documents. The current list is shown in Workspace settings and will be confirmed before launch. Supplier document reading uses a local mock in this prototype, so no supplier document is sent to an AI provider.',
  ]],
]

export function PrivacyPage() {
  return (
    <Box sx={{ minHeight: '100svh', bgcolor: '#FFFFFF' }}>
      <Box component="header" sx={{ borderBottom: `1px solid ${tokens.border}` }}>
        <Container maxWidth="md">
          <Stack direction="row" sx={{ minHeight: 72, alignItems: 'center', justifyContent: 'space-between' }}>
            <Logo />
            <Button component={RouterLink} to="/pricing" color="inherit">Pricing</Button>
          </Stack>
        </Container>
      </Box>
      <Container maxWidth="md" component="main" sx={{ py: { xs: 5, md: 7 } }}>
        <Typography variant="h1" sx={{ mb: 1 }}>How FylFox handles business data</Typography>
        <Typography sx={{ color: tokens.muted, mb: 4 }}>A plain-English summary for business workspaces under UK GDPR. Draft for the pilot; not legal advice.</Typography>
        <Stack spacing={3}>
          {sections.map(([title, paragraphs]) => (
            <Box key={title}>
              <Typography component="h2" sx={{ fontSize: 19, fontWeight: 750, mb: 1 }}>{title}</Typography>
              {paragraphs.map((text) => <Typography key={text} sx={{ color: tokens.body, lineHeight: 1.65, mb: 1 }}>{text}</Typography>)}
            </Box>
          ))}
        </Stack>
      </Container>
    </Box>
  )
}
