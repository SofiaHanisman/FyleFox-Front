import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import {
  Box,
  Button,
  Container,
  Link,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'

import { Logo } from '../features/auth/components/AuthLayout'
import type { AccountType } from '../features/auth/api'
import { PLAN_CATALOG, PRICE_NOTE } from '../features/plans/catalog'
import { tokens } from '../theme'

const tradeTypes = [
  'Boilers & heating',
  'Roofing',
  'Kitchens & bathrooms',
  'Extensions',
  'Electrics & rewiring',
  'Damp & repairs',
  'Void refurbishments',
]

const steps = [
  { number: '01', title: 'Upload', text: 'Add a photo, PDF or forwarded email. Compare one quote or several.' },
  { number: '02', title: 'Understand', text: 'See a plain-English summary, with missing work and extras called out.' },
  { number: '03', title: 'Ask & agree', text: 'Get clear questions to send your trader before work begins.' },
  { number: '04', title: 'Check the invoice', text: 'Compare the final bill with the quote and changes you approved.' },
]

const homeownerBenefits = [
  'See what is included and what is missing',
  'Compare up to three quotes like-for-like',
  'Know what to ask before you sign',
  'Check the invoice when the job is done',
]

const landlordBenefits = [
  'Keep quotes and receipts organised by property',
  'Spot overcharges before paying contractors',
  'Track what you have paid each trader',
  'Keep repair costs ready for tax time',
]

function ReportPreview() {
  return (
    <Box
      aria-label="Example quote review"
      sx={{
        position: 'relative',
        maxWidth: 520,
        mx: 'auto',
        p: { xs: 1.5, sm: 2.5 },
        bgcolor: '#F3F0E9',
        border: '1px solid #E5DED2',
        borderRadius: '8px',
        transform: { md: 'rotate(1deg)' },
      }}
    >
      <Paper variant="outlined" sx={{ overflow: 'hidden', borderRadius: '6px', borderColor: '#E7E2D9' }}>
        <Box sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid #E7E2D9', display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Stack spacing={0.25}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, color: tokens.muted, textTransform: 'uppercase' }}>Quote review</Typography>
            <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Heating system replacement</Typography>
          </Stack>
          <Typography sx={{ color: '#35634A', fontSize: 12, fontWeight: 700, alignSelf: 'center', whiteSpace: 'nowrap' }}>Ready to review</Typography>
        </Box>
        <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 2 }}>
            <Typography sx={{ fontSize: 13, color: tokens.muted }}>Quoted total</Typography>
            <Typography sx={{ fontSize: 24, lineHeight: 1.2, fontWeight: 700 }}>£4,280</Typography>
          </Box>
          <Box sx={{ height: 1, bgcolor: '#E7E2D9', mb: 2 }} />
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: tokens.muted, mb: 1 }}>WHAT TO CHECK</Typography>
          <Stack spacing={1}>
            {[
              ['Missing detail', 'Waste removal is not listed', '#9A4A14'],
              ['Ask the trader', 'Confirm the warranty period', '#35634A'],
              ['Included', 'Labour and system controls', '#35634A'],
            ].map(([label, detail, color]) => (
              <Box key={label} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '130px 1fr' }, gap: 0.5, py: 1, borderBottom: '1px solid #F0ECE5' }}>
                <Typography sx={{ fontSize: 12, color, fontWeight: 700 }}>{label}</Typography>
                <Typography sx={{ fontSize: 13, color: tokens.body }}>{detail}</Typography>
              </Box>
            ))}
          </Stack>
          <Box sx={{ mt: 2, p: 1.5, bgcolor: '#F8F5EE', borderLeft: `3px solid ${tokens.orange}` }}>
            <Typography sx={{ fontSize: 12, color: tokens.body, lineHeight: 1.5 }}>
              A clear scope makes it easier to compare quotes and avoid surprises later.
            </Typography>
          </Box>
        </Box>
      </Paper>
      <Typography sx={{ mt: 1.25, textAlign: 'center', fontSize: 12, color: tokens.muted }}>
        Example report preview
      </Typography>
    </Box>
  )
}

export function LandingPage() {
  const [accountType, setAccountType] = useState<AccountType>('homeowner')
  const landlord = accountType === 'landlord'
  const business = accountType === 'business'
  const registerPath = `/register?account_type=${accountType}`

  return (
    <Box sx={{ bgcolor: '#FFFFFF', color: tokens.ink, overflow: 'hidden' }}>
      <Box component="header" sx={{ borderBottom: '1px solid #EAE7E1', bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Box
            component="nav"
            aria-label="Main"
            sx={{ minHeight: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
          >
            <Logo />
            <Stack direction="row" spacing={3} sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
              <Link href="#how-it-works" underline="none" sx={{ color: tokens.body, fontSize: 14 }}>How it works</Link>
              <Link href="#homeowners" underline="none" sx={{ color: tokens.body, fontSize: 14 }}>Homeowners</Link>
              <Link href="#landlords" underline="none" sx={{ color: tokens.body, fontSize: 14 }}>Landlords</Link>
              <Link href="#businesses" underline="none" sx={{ color: tokens.body, fontSize: 14 }}>Businesses</Link>
              <Link component={RouterLink} to="/pricing" underline="none" sx={{ color: tokens.body, fontSize: 14 }}>Pricing</Link>
            </Stack>
            <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
              <Button component={RouterLink} to="/login" color="inherit" sx={{ minWidth: 0, px: 1.5 }}>Log in</Button>
              <Button component={RouterLink} to={registerPath} variant="contained" sx={{ px: { xs: 1.5, sm: 2.25 } }}>Get started</Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      <Box component="main">
        <Container maxWidth="lg">
          <Box
            component="section"
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
              gap: { xs: 5, md: 8 },
              alignItems: 'center',
              py: { xs: 7, sm: 9, md: 11 },
            }}
          >
            <Stack spacing={3}>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={accountType}
                aria-label="Choose your account type"
                onChange={(_, value: AccountType | null) => value && setAccountType(value)}
                sx={{ alignSelf: 'flex-start', border: '1px solid #CFC9BF', borderRadius: '6px', overflow: 'hidden' }}
              >
                <ToggleButton value="homeowner" sx={{ px: 2, py: 1 }}>I’m a homeowner</ToggleButton>
                <ToggleButton value="landlord" sx={{ px: 2, py: 1 }}>I’m a landlord</ToggleButton>
                <ToggleButton value="business" sx={{ px: 2, py: 1 }}>I run a business</ToggleButton>
              </ToggleButtonGroup>
              <Stack spacing={1.75}>
                <Typography component="p" sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {business ? 'Supplier document checks for small businesses' : 'Quote & invoice checking for property work'}
                </Typography>
                <Typography component="h1" sx={{ maxWidth: 620, fontSize: { xs: 39, sm: 50, md: 56 }, lineHeight: 1.06, fontWeight: 750, letterSpacing: 0, color: '#211F1C' }}>
                  {business ? 'Check every supplier invoice before anyone presses pay.' : landlord ? 'Check every repair quote before you approve it.' : 'Know what’s in your builder’s quote before you sign.'}
                </Typography>
                <Typography sx={{ maxWidth: 570, fontSize: { xs: 17, sm: 19 }, lineHeight: 1.6, color: tokens.body }}>
                  {business
                    ? 'Invoices, purchase orders and credit notes in one searchable place — read, matched and checked for duplicates, gaps and mismatches.'
                    : landlord
                    ? 'Understand the work, spot what is missing, and keep each property’s costs in order — from quote to final invoice.'
                    : 'Get a plain-English breakdown, see what may be missing, compare quotes fairly, and check the final invoice against what you agreed.'}
                </Typography>
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button component={RouterLink} to="/free-summary" variant="contained" size="large">Check a quote free</Button>
                <Button href="#how-it-works" variant="outlined" size="large">See how it works</Button>
              </Stack>
              <Typography sx={{ color: tokens.muted, fontSize: 13 }}>Free quote check · QuoteAI from £8.99 · no subscription needed</Typography>
            </Stack>
            <ReportPreview />
          </Box>
        </Container>

        <Box sx={{ borderTop: '1px solid #EAE7E1', borderBottom: '1px solid #EAE7E1', bgcolor: '#FFFFFF' }}>
          <Container maxWidth="lg">
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 1.5, md: 2 }} sx={{ py: 2.25, alignItems: { md: 'center' } }}>
              <Typography sx={{ flexShrink: 0, color: tokens.muted, fontSize: 13 }}>Works with quotes for</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {tradeTypes.map((trade) => (
                  <Box key={trade} sx={{ border: '1px solid #DCD7CE', borderRadius: '999px', px: 1.5, py: 0.75, bgcolor: '#FFFFFF', fontSize: 13, color: tokens.body }}>{trade}</Box>
                ))}
              </Box>
            </Stack>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <Box component="section" id="how-it-works" sx={{ py: { xs: 8, md: 11 }, scrollMarginTop: 24 }}>
            <Stack spacing={1} sx={{ mb: 5, maxWidth: 620 }}>
              <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>From quote to final invoice</Typography>
              <Typography component="h2" sx={{ fontSize: { xs: 30, sm: 38 }, lineHeight: 1.15, fontWeight: 700 }}>A clearer decision at every step.</Typography>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: { xs: 2.5, md: 3 } }}>
              {steps.map((step) => (
                <Box key={step.number} sx={{ borderTop: `2px solid ${tokens.orange}`, pt: 2 }}>
                  <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800 }}>{step.number}</Typography>
                  <Typography component="h3" sx={{ mt: 1, mb: 0.75, fontSize: 19, fontWeight: 700 }}>{step.title}</Typography>
                  <Typography sx={{ color: tokens.body, fontSize: 14, lineHeight: 1.6 }}>{step.text}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>

        <Box sx={{ bgcolor: '#FFFFFF', borderTop: '1px solid #EAE7E1', borderBottom: '1px solid #EAE7E1' }}>
          <Container maxWidth="lg">
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
              <Box component="section" id="homeowners" sx={{ py: { xs: 7, md: 9 }, pr: { md: 6 }, scrollMarginTop: 24 }}>
                <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>HOMEOWNERS</Typography>
                <Typography component="h2" sx={{ mt: 1.5, mb: 2, fontSize: 30, lineHeight: 1.2, fontWeight: 700 }}>One big job? Get it right first time.</Typography>
                <Stack spacing={1.25} sx={{ mb: 3 }}>
                  {homeownerBenefits.map((benefit) => <Typography key={benefit} sx={{ color: tokens.body, fontSize: 15 }}>✓&nbsp; {benefit}</Typography>)}
                </Stack>
                <Button component={RouterLink} to="/pricing" variant="contained">See homeowner plans</Button>
              </Box>
              <Box component="section" id="landlords" sx={{ py: { xs: 7, md: 9 }, pl: { md: 6 }, borderTop: { xs: '1px solid #DED9CF', md: 0 }, borderLeft: { md: '1px solid #DED9CF' }, scrollMarginTop: 24 }}>
                <Typography sx={{ color: '#35634A', fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>LANDLORDS</Typography>
                <Typography component="h2" sx={{ mt: 1.5, mb: 2, fontSize: 30, lineHeight: 1.2, fontWeight: 700 }}>Every repair, every property, checked.</Typography>
                <Stack spacing={1.25} sx={{ mb: 3 }}>
                  {landlordBenefits.map((benefit) => <Typography key={benefit} sx={{ color: tokens.body, fontSize: 15 }}>✓&nbsp; {benefit}</Typography>)}
                </Stack>
                <Button component={RouterLink} to="/pricing#landlords" variant="outlined">See landlord plans</Button>
                <Typography sx={{ mt: 1, color: tokens.muted, fontSize: 13 }}>Plans from £14.99 / month</Typography>
              </Box>
            </Box>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <Box component="section" id="businesses" sx={{ py: { xs: 7, md: 9 }, scrollMarginTop: 24, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, alignItems: 'center' }}>
            <Box>
              <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em' }}>SMALL BUSINESSES</Typography>
              <Typography component="h2" sx={{ mt: 1.5, mb: 2, fontSize: 30, lineHeight: 1.2, fontWeight: 700 }}>Supplier documents, checked before you pay.</Typography>
              <Stack spacing={1.25} sx={{ mb: 3 }}>
                {['Upload PDFs and photos; key fields are read for you to confirm', 'Invoices matched to purchase orders, deliveries and credit notes', 'Duplicates, gaps and mismatches explained in plain English', 'Unlimited team members, priced on documents'].map((benefit) => (
                  <Typography key={benefit} sx={{ color: tokens.body, fontSize: 15 }}>✓&nbsp; {benefit}</Typography>
                ))}
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button component={RouterLink} to="/register?account_type=business" variant="contained">Start a 14-day free trial</Button>
                <Button component={RouterLink} to="/pricing#business" variant="outlined">See business plans</Button>
              </Stack>
              <Typography sx={{ mt: 1, color: tokens.muted, fontSize: 13 }}>Plans from £39 / month · 50 documents free, no card</Typography>
            </Box>
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: '8px', borderColor: '#DCD7CE' }}>
              <Typography sx={{ fontSize: 12, fontWeight: 800, color: tokens.muted, mb: 1.5 }}>EXAMPLE EXCEPTION</Typography>
              <Typography sx={{ fontWeight: 700 }}>Invoiced more than delivered</Typography>
              <Typography sx={{ fontSize: 13, color: tokens.muted, mb: 1 }}>Northside Timber Ltd · Invoice INV-2041 · PO-118</Typography>
              <Typography sx={{ fontSize: 14, color: tokens.body }}>Delivery notes for purchase order PO-118 show 90 of ‘Treated timber 47x100 3.6m’ received, but 100 are invoiced.</Typography>
            </Paper>
          </Box>
        </Container>

        <Container maxWidth="lg">
          <Box component="section" sx={{ py: { xs: 8, md: 11 } }}>
            <Stack spacing={1} sx={{ mb: 5, maxWidth: 620 }}>
              <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>A second opinion, without the surveyor’s fee</Typography>
              <Typography component="h2" sx={{ fontSize: { xs: 30, sm: 38 }, lineHeight: 1.15, fontWeight: 700 }}>More than a price check.</Typography>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3 }}>
              {[
                ['Reads the actual quote', 'Scope, specifications, exclusions and terms — not just the total.'],
                ['Tells you what to do next', 'Useful questions and clear messages, ready to send.'],
                ['Checks the final bill', 'Compare the invoice with the quote and agreed changes.'],
                ['Keeps records together', 'Keep repair documents easier to find when you need them.'],
              ].map(([title, text]) => (
                <Box key={title} sx={{ borderTop: '1px solid #DCD7CE', pt: 2 }}>
                  <Typography component="h3" sx={{ mb: 1, fontSize: 17, fontWeight: 700 }}>{title}</Typography>
                  <Typography sx={{ color: tokens.body, fontSize: 14, lineHeight: 1.6 }}>{text}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>

        <Box id="pricing" sx={{ bgcolor: '#FFFFFF', borderTop: '1px solid #EAE7E1', scrollMarginTop: 24 }}>
          <Container maxWidth="lg">
            <Box sx={{ py: { xs: 8, md: 10 } }}>
              <Stack direction={{ xs: 'column', md: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { md: 'flex-end' }, gap: 2, mb: 4 }}>
                <Box>
                  <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Straightforward pricing</Typography>
                  <Typography component="h2" sx={{ mt: 1.5, fontSize: { xs: 30, sm: 38 }, fontWeight: 700 }}>Start with the job in front of you.</Typography>
                </Box>
                <ToggleButtonGroup exclusive size="small" value={accountType} aria-label="Show plans for"
                  onChange={(_, value: AccountType | null) => value && setAccountType(value)}
                  sx={{ alignSelf: { xs: 'flex-start', md: 'auto' }, border: '1px solid #CFC9BF', borderRadius: '6px', overflow: 'hidden', bgcolor: '#FFFFFF' }}>
                  <ToggleButton value="homeowner" sx={{ px: 2, py: 1 }}>Homeowner plans</ToggleButton>
                  <ToggleButton value="landlord" sx={{ px: 2, py: 1 }}>Landlord plans</ToggleButton>
                </ToggleButtonGroup>
              </Stack>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: `repeat(${landlord ? 4 : 3}, 1fr)` }, gap: 2 }}>
                {PLAN_CATALOG.filter((plan) => plan.accounts.includes(accountType)).map((plan) => (
                  <Paper key={plan.id} variant="outlined" sx={{ p: 3, borderRadius: '8px', display: 'flex', flexDirection: 'column',
                    borderColor: plan.badge ? tokens.orange : '#DCD7CE', borderWidth: plan.badge ? 2 : 1, position: 'relative' }}>
                    {plan.badge && (
                      <Box sx={{ position: 'absolute', top: -12, left: 20, bgcolor: tokens.orange, color: '#FFFFFF', fontSize: 11, fontWeight: 800, px: 1.25, py: 0.25, borderRadius: '999px' }}>
                        {plan.badge}
                      </Box>
                    )}
                    <Typography sx={{ fontSize: 15, fontWeight: 750 }}>{plan.name}</Typography>
                    <Stack direction="row" spacing={0.75} sx={{ mt: 1, alignItems: 'baseline', flexWrap: 'wrap' }}>
                      <Typography sx={{ fontSize: 30, fontWeight: 800, lineHeight: 1.1 }}>{plan.price}</Typography>
                      {plan.period && <Typography sx={{ fontSize: 13, color: tokens.muted }}>{plan.period}</Typography>}
                    </Stack>
                    <Typography sx={{ mt: 1, color: tokens.body, fontSize: 14, fontWeight: 600 }}>{plan.summary}</Typography>
                    <Stack component="ul" spacing={0.75} sx={{ listStyle: 'none', p: 0, mt: 2, mb: 3, flex: 1 }}>
                      {plan.points.slice(0, 4).map((point) => (
                        <Typography component="li" key={point} sx={{ fontSize: 13, color: tokens.body, lineHeight: 1.45 }}>✓&nbsp; {point}</Typography>
                      ))}
                    </Stack>
                    <Button component={RouterLink} to={plan.id === 'free' ? '/free-summary' : `/pricing${landlord ? '#landlords' : ''}`}
                      variant={plan.badge ? 'contained' : 'outlined'}>
                      {plan.id === 'free' ? 'Check a quote free' : `Choose ${plan.name}`}
                    </Button>
                  </Paper>
                ))}
              </Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ mt: 2.5, justifyContent: 'space-between', gap: 1 }}>
                <Typography sx={{ fontSize: 13, color: tokens.muted }}>{PRICE_NOTE}</Typography>
                <Link component={RouterLink} to="/pricing" sx={{ fontSize: 13, fontWeight: 600 }}>Compare all plan features</Link>
              </Stack>
            </Box>
          </Container>
        </Box>

        <Box sx={{ bgcolor: '#FFFFFF', borderTop: '1px solid #EAE7E1' }}>
          <Container maxWidth="lg">
            <Box sx={{ py: { xs: 7, md: 9 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr auto' }, gap: 3, alignItems: 'center' }}>
              <Stack spacing={1.25}>
                <Typography component="h2" sx={{ fontSize: { xs: 29, sm: 36 }, lineHeight: 1.15, fontWeight: 700 }}>Got a quote on the table?</Typography>
                <Typography sx={{ color: tokens.body, fontSize: 16 }}>Get a clearer view of the work before you commit.</Typography>
              </Stack>
              <Button component={RouterLink} to={registerPath} variant="contained" size="large">Get started free</Button>
            </Box>
          </Container>
        </Box>
      </Box>

      <Box component="footer" sx={{ bgcolor: '#FFFFFF', color: tokens.ink, borderTop: '1px solid #EAE7E1' }}>
        <Container maxWidth="lg">
          <Box sx={{ py: 4, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 3, alignItems: 'flex-start' }}>
            <Stack spacing={1}>
              <Logo />
              <Typography sx={{ maxWidth: 310, color: tokens.muted, fontSize: 13 }}>Quote, invoice and supplier document checking.</Typography>
            </Stack>
            <Stack direction="row" spacing={3} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              <Link href="#homeowners" underline="none" sx={{ color: tokens.body, fontSize: 13 }}>Homeowners</Link>
              <Link href="#landlords" underline="none" sx={{ color: tokens.body, fontSize: 13 }}>Landlords</Link>
              <Link href="#businesses" underline="none" sx={{ color: tokens.body, fontSize: 13 }}>Businesses</Link>
              <Link component={RouterLink} to="/pricing" underline="none" sx={{ color: tokens.body, fontSize: 13 }}>Pricing</Link>
              <Link component={RouterLink} to="/privacy" underline="none" sx={{ color: tokens.body, fontSize: 13 }}>Privacy</Link>
              <Link component={RouterLink} to="/login" underline="none" sx={{ color: tokens.body, fontSize: 13 }}>Log in</Link>
            </Stack>
          </Box>
        </Container>
      </Box>
    </Box>
  )
}