import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Button, Container, Link, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'

import { Logo } from '../features/auth/components/AuthLayout'
import { BUSINESS_TERMS, PLAN_CATALOG, PRICE_NOTE } from '../features/plans/catalog'
import { tokens } from '../theme'

const businessPlans = PLAN_CATALOG.filter((plan) => plan.accounts.includes('business'))

const homeownerPlans = [
  {
    id: 'free-summary',
    eyebrow: 'Homeowners, landlords and individuals',
    name: 'Quote Check',
    price: 'Free',
    period: '',
    points: ['2-document drop-in upload (photo, PDF, email)', 'Side-by-side summary table', 'UK price check verdict', 'Top 3 things to ask'],
    action: 'Check a quote',
    href: '/free-summary',
  },
  {
    id: 'quote-ai',
    eyebrow: 'Stuck in negotiation',
    name: 'QuoteAI',
    price: '£8.99',
    period: '7-day non-recurring plan',
    points: [
      'Up to 4 document upload',
      'Full line-by-line comparison and categorisation',
      'AI clarification and negotiation emails, written for you and ready to send',
      'Trader checks (Gas Safe, Companies House, trade body) · live data source pending',
      'Unlimited re-checks',
    ],
    action: 'Get QuoteAI',
    href: '/register?account_type=homeowner',
  },
  {
    id: 'project-pass',
    eyebrow: 'Job in progress',
    name: 'Project Pass',
    price: '£11.99',
    period: '/month',
    badge: 'Best for a live job',
    points: [
      'Everything above',
      'Project dashboard (limited to 1 property)',
      'Message inbox',
      'Log of agreed changes',
      'AI final invoice check and reminders',
    ],
    action: 'Choose Project Pass',
    href: '/register?account_type=homeowner',
    featured: true,
  },
]

const landlordPlans = [
  {
    id: 'landlord',
    name: 'Landlord',
    price: '£14.99',
    period: '/month',
    points: [
      'Everything above',
      'Manage up to 10 properties',
      'Unlimited quote and invoice checks',
      'Supplier and trader price history',
      'Basic certificate and renewal reminders',
      'Expense export for tax',
    ],
    action: 'Choose Landlord',
    href: '/register?account_type=landlord',
  },
  {
    id: 'landlord-pro',
    name: 'Landlord Pro',
    price: '£34.99',
    period: '/month · everything in Landlord, with unlimited properties',
    badge: 'Compliance hub included',
    points: [
      ['Certificate vault', 'Track gas safety, EICR and EPC expiry dates and renewals.'],
      ['Repair response timers', 'Deadline countdowns and an evidence trail for repair reports.'],
      ['Landlord database and ombudsman readiness', 'Property, safety and contact records kept export-ready.'],
      ['EPC C planner', 'Plan upgrades and track spend property by property.'],
    ],
    extras: ['Repair reporting from tenants or staff', 'Supplier scorecards', 'MTD-ready expense categories', 'Extra users'],
    action: 'Choose Landlord Pro',
    href: '/register?account_type=landlord',
    featured: true,
  },
]

const questions = [
  {
    title: 'QuoteAI or Project Pass: which do I need?',
    answer: 'Choose QuoteAI if you are comparing quotes or negotiating. Choose Project Pass once a job is in progress and you want a project dashboard and a final invoice check.',
  },
  {
    title: 'Where do your typical prices come from?',
    answer: 'Price checks use UK repair and maintenance benchmarks and information from quotes shared on the platform. They are guidance for comparison, not a contractor’s quote.',
  },
  {
    title: 'What does the Compliance hub cover?',
    answer: 'The hub helps organise certificate dates, repair response timers and property records. It supports your record keeping and is not legal advice.',
  },
  {
    title: 'Will QuoteAI renew automatically?',
    answer: 'No. QuoteAI is a 7-day non-recurring plan. Project Pass and the landlord plans are monthly.',
  },
  {
    title: 'How are business plans priced?',
    answer: 'By documents, not people: every plan includes unlimited team members. Each supplier invoice, purchase order, credit note, delivery note or statement counts as one document. Above the allowance, documents are £0.09 each.',
  },
  {
    title: 'Does FylFox pay or approve invoices?',
    answer: 'No. FylFox reads, matches and flags supplier documents for a person to review. Your team decides what to approve and pay, and your accounting package stays the system of record.',
  },
]

function BusinessPricing() {
  const [yearly, setYearly] = useState(false)
  return (
    <Box component="section" id="business" aria-labelledby="business-plans" sx={{ py: { xs: 6, md: 8 }, scrollMarginTop: 16 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', gap: 1.5, mb: 3 }}>
        <Stack spacing={0.75}>
          <Typography sx={{ color: tokens.orange, fontSize: 11, fontWeight: 800, letterSpacing: '0.08em' }}>FOR SMALL BUSINESSES</Typography>
          <Typography id="business-plans" component="h2" sx={{ fontSize: 25, fontWeight: 750 }}>Supplier documents, checked before you pay</Typography>
          <Typography sx={{ maxWidth: 720, color: tokens.body, fontSize: 14, lineHeight: 1.55 }}>
            Invoices, purchase orders and credit notes in one searchable place, matched and checked for duplicates, gaps and mismatches. Priced on documents, not on people.
          </Typography>
        </Stack>
        <ToggleButtonGroup exclusive size="small" value={yearly} onChange={(_, value: boolean | null) => value !== null && setYearly(value)}>
          <ToggleButton value={false}>Monthly</ToggleButton>
          <ToggleButton value={true}>Yearly · 2 months free</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, alignItems: 'stretch' }}>
        {businessPlans.map((plan) => {
          const featured = plan.id === 'growth'
          return (
            <Paper key={plan.id} variant="outlined" sx={{ display: 'flex', flexDirection: 'column', gap: 1.75, p: { xs: 2.5, sm: 3 }, borderRadius: '8px', borderColor: featured ? tokens.orange : '#DED8CE', borderWidth: featured ? 2 : 1, bgcolor: featured ? '#FFFCF8' : '#FFFFFF' }}>
              <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                <Typography component="h3" sx={{ fontSize: 19, fontWeight: 750 }}>{plan.name}</Typography>
                {plan.badge && <Box sx={{ bgcolor: tokens.orange, color: '#FFFFFF', px: 1.1, py: 0.4, borderRadius: '999px', fontSize: 10, fontWeight: 800 }}>{plan.badge}</Box>}
              </Stack>
              <Price value={yearly ? plan.yearlyPrice! : plan.price} period={yearly ? '/year' : plan.period} />
              <Typography sx={{ color: tokens.muted, fontSize: 13 }}>{plan.audience}</Typography>
              <CheckList points={plan.points} />
              <Button component={RouterLink} to="/register?account_type=business" variant={featured ? 'contained' : 'outlined'} fullWidth sx={{ mt: 'auto' }}>
                Start free trial
              </Button>
            </Paper>
          )
        })}
      </Box>
      <Box sx={{ mt: 3, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(5, 1fr)' }, gap: 1.5 }}>
        {BUSINESS_TERMS.map(([term, detail]) => (
          <Box key={term} sx={{ p: 1.5, bgcolor: '#F8F5EF', borderRadius: '6px' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 750, mb: 0.5 }}>{term}</Typography>
            <Typography sx={{ color: tokens.body, fontSize: 12, lineHeight: 1.5 }}>{detail}</Typography>
          </Box>
        ))}
      </Box>
      <Typography sx={{ mt: 2, color: tokens.muted, fontSize: 12, lineHeight: 1.5 }}>
        Business prices are planning assumptions to be confirmed in customer interviews; VAT treatment is to be confirmed. <Link component={RouterLink} to="/privacy">How we handle business data</Link>.
      </Typography>
    </Box>
  )
}

function Price({ value, period }: { value: string; period: string }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'baseline', flexWrap: 'wrap', columnGap: 1, rowGap: 0.25 }}>
      <Typography sx={{ fontSize: { xs: 34, sm: 38 }, lineHeight: 1.1, fontWeight: 750 }}>{value}</Typography>
      <Typography sx={{ color: tokens.muted, fontSize: 14 }}>{period}</Typography>
    </Stack>
  )
}

function CheckList({ points }: { points: string[] }) {
  return (
    <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {points.map((point) => (
        <Box component="li" key={point} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start', color: tokens.body, fontSize: 14, lineHeight: 1.45 }}>
          <Typography component="span" aria-hidden="true" sx={{ color: '#35634A', fontSize: 15, fontWeight: 800, lineHeight: 1.3 }}>✓</Typography>
          <span>{point}</span>
        </Box>
      ))}
    </Stack>
  )
}

export function PricingPage() {
  return (
    <Box sx={{ minHeight: '100svh', bgcolor: '#FFFFFF', color: tokens.ink }}>
      <Box component="header" sx={{ borderBottom: `1px solid ${tokens.border}`, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Stack component="nav" aria-label="Main" direction="row" sx={{ minHeight: 72, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
            <Logo />
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Button component={RouterLink} to="/" color="inherit">Home</Button>
              <Button component={RouterLink} to="/register" variant="contained">Create account</Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Box component="main">
        <Box sx={{ bgcolor: '#FFFFFF', borderBottom: '1px solid #EAE3D8' }}>
          <Container maxWidth="lg">
            <Stack spacing={1.5} sx={{ py: { xs: 6, md: 8 }, alignItems: 'center', textAlign: 'center' }}>
              <Typography sx={{ color: tokens.orange, fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Clear options, no surprises
              </Typography>
              <Typography component="h1" sx={{ maxWidth: 760, fontSize: { xs: 34, sm: 44 }, lineHeight: 1.12, fontWeight: 750 }}>
                Pay for the job you’re doing
              </Typography>
              <Typography sx={{ maxWidth: 700, color: tokens.body, fontSize: { xs: 16, sm: 18 }, lineHeight: 1.55 }}>
                Homeowners can pay once for a quote review or for support through the whole job. Landlords get checks and records across every property. Businesses check every supplier document before it is paid.
              </Typography>
            </Stack>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <Box component="section" aria-labelledby="homeowner-plans" sx={{ py: { xs: 6, md: 8 } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'flex-end' }, justifyContent: 'space-between', gap: 1.5, mb: 3 }}>
              <Box>
                <Typography id="homeowner-plans" component="h2" sx={{ fontSize: 25, fontWeight: 750 }}>For homeowners</Typography>
                <Typography sx={{ color: tokens.muted, fontSize: 14, mt: 0.5 }}>Start with a free summary, then choose the support your job needs.</Typography>
              </Box>
              <Link component={RouterLink} to="/register?account_type=homeowner">Homeowner account →</Link>
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, alignItems: 'stretch' }}>
              {homeownerPlans.map((plan) => (
                <Paper
                  key={plan.id}
                  variant="outlined"
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.75,
                    p: { xs: 2.5, sm: 3 },
                    borderRadius: '8px',
                    borderColor: plan.featured ? tokens.orange : '#DED8CE',
                    borderWidth: plan.featured ? 2 : 1,
                    bgcolor: plan.featured ? '#FFFCF8' : '#FFFFFF',
                  }}
                >
                  <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Typography sx={{ fontSize: 11, letterSpacing: '0.06em', fontWeight: 800, textTransform: 'uppercase', color: tokens.muted }}>
                      {plan.eyebrow}
                    </Typography>
                    {plan.badge && <Box sx={{ bgcolor: tokens.orange, color: '#FFFFFF', px: 1.1, py: 0.4, borderRadius: '999px', fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap' }}>{plan.badge}</Box>}
                  </Stack>
                  <Typography component="h3" sx={{ fontSize: 19, lineHeight: 1.3, fontWeight: 750 }}>{plan.name}</Typography>
                  <Price value={plan.price} period={plan.period} />
                  <CheckList points={plan.points} />
                  <Button component={RouterLink} to={plan.href} variant={plan.featured ? 'contained' : 'outlined'} fullWidth sx={{ mt: 'auto' }}>
                    {plan.action}
                  </Button>
                </Paper>
              ))}
            </Box>
          </Box>
        </Container>

        <Box sx={{ bgcolor: '#FFFFFF', borderTop: '1px solid #EAE3D8', borderBottom: '1px solid #EAE3D8' }}>
          <Container maxWidth="lg">
            <Box component="section" id="landlords" aria-labelledby="landlord-plans" sx={{ py: { xs: 6, md: 8 }, scrollMarginTop: 16 }}>
              <Stack spacing={0.75} sx={{ mb: 3 }}>
                <Typography sx={{ color: '#35634A', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em' }}>FOR LANDLORDS</Typography>
                <Typography id="landlord-plans" component="h2" sx={{ fontSize: 25, fontWeight: 750 }}>Checks for every property</Typography>
                <Typography sx={{ maxWidth: 760, color: tokens.body, fontSize: 14, lineHeight: 1.55 }}>
                  Unlimited checks on every repair, plus an optional Compliance hub to help keep you ahead of important dates.
                </Typography>
              </Stack>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '0.8fr 1.2fr' }, gap: 2, alignItems: 'stretch' }}>
                {landlordPlans.map((plan) => (
                  <Paper
                    key={plan.id}
                    variant="outlined"
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.75,
                      p: { xs: 2.5, sm: 3 },
                      borderRadius: '8px',
                      borderColor: plan.featured ? tokens.ink : '#DED8CE',
                      borderWidth: plan.featured ? 2 : 1,
                      bgcolor: '#FFFFFF',
                    }}
                  >
                    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                      <Typography component="h3" sx={{ fontSize: 20, fontWeight: 750 }}>{plan.name}</Typography>
                      {plan.badge && <Box sx={{ bgcolor: tokens.ink, color: '#FFFFFF', px: 1.1, py: 0.4, borderRadius: '999px', fontSize: 10, fontWeight: 800 }}>{plan.badge}</Box>}
                    </Stack>
                    <Price value={plan.price} period={plan.period} />
                    {'points' in plan && typeof plan.points[0] === 'string' ? (
                      <CheckList points={plan.points as string[]} />
                    ) : (
                      <>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
                          {(plan.points as [string, string][]).map(([title, detail]) => (
                            <Box key={title} sx={{ p: 1.5, bgcolor: '#F8F5EF', borderRadius: '6px' }}>
                              <Typography sx={{ fontSize: 13, fontWeight: 750, mb: 0.5 }}>{title}</Typography>
                              <Typography sx={{ color: tokens.body, fontSize: 12, lineHeight: 1.5 }}>{detail}</Typography>
                            </Box>
                          ))}
                        </Box>
                        <CheckList points={plan.extras ?? []} />
                      </>
                    )}
                    <Button component={RouterLink} to={plan.href} variant={plan.featured ? 'contained' : 'outlined'} sx={{ alignSelf: { sm: 'flex-start' }, mt: 'auto' }}>
                      {plan.action}
                    </Button>
                  </Paper>
                ))}
              </Box>
              <Typography sx={{ mt: 2, color: tokens.muted, fontSize: 12, lineHeight: 1.5 }}>
                {PRICE_NOTE} Compliance features support record keeping and are not legal advice. Rules and guidance may change.
              </Typography>
            </Box>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <BusinessPricing />
        </Container>

        <Box sx={{ bgcolor: '#FFFFFF', borderTop: '1px solid #EAE3D8' }}>
          <Container maxWidth="lg">
            <Box sx={{ py: { xs: 5, md: 6 } }}>
              <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750, mb: 0.5 }}>Accountants and bookkeepers</Typography>
              <Typography sx={{ color: tokens.body, fontSize: 14, lineHeight: 1.5, maxWidth: 760 }}>
                Earn 20% of each referred client’s plan every month, or work inside each client’s workspace once they invite you. Create a business account, then open Accountant partners to get your referral code.
              </Typography>
            </Box>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <Box sx={{ py: { xs: 5, md: 7 } }}>
            <Box sx={{ p: { xs: 2.5, sm: 3.5 }, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, bgcolor: '#FFFFFF', border: '1px solid #EAE3D8', borderRadius: '8px' }}>
              <Box sx={{ flex: '1 1 400px' }}>
                <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750, mb: 0.5 }}>Letting agents and property managers</Typography>
                <Typography sx={{ color: tokens.body, fontSize: 14, lineHeight: 1.5 }}>
                  Looking for multi-user access or a platform integration? Talk with us about portfolio requirements.
                </Typography>
              </Box>
              <Button component="a" href="mailto:hello@fylfox.example" variant="outlined">Talk to us</Button>
            </Box>
          </Box>

          <Box component="section" aria-labelledby="pricing-questions" sx={{ maxWidth: 820, mx: 'auto', pb: { xs: 7, md: 9 } }}>
            <Typography id="pricing-questions" component="h2" sx={{ fontSize: 24, fontWeight: 750, mb: 1.5 }}>Pricing questions</Typography>
            <Stack>
              {questions.map((question) => (
                <Box component="details" key={question.title} sx={{ py: 1.75, borderBottom: '1px solid #DED8CE', '& summary': { cursor: 'pointer', fontWeight: 700, fontSize: 15 }, '& p': { color: tokens.body, fontSize: 14, lineHeight: 1.6, mb: 0 } }}>
                  <Box component="summary">{question.title}</Box>
                  <Typography component="p" sx={{ pt: 1.25 }}>{question.answer}</Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Container>
      </Box>

      <Box component="footer" sx={{ borderTop: `1px solid ${tokens.border}`, bgcolor: '#FFFFFF' }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ py: 3, alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 2 }}>
            <Typography sx={{ color: tokens.muted, fontSize: 13 }}>FylFox · Quote, invoice and supplier document checking</Typography>
            <Stack direction="row" spacing={2.5}>
              <Link component={RouterLink} to="/" underline="hover" sx={{ fontSize: 13 }}>Home</Link>
              <Link component={RouterLink} to="/privacy" underline="hover" sx={{ fontSize: 13 }}>Privacy</Link>
              <Link component={RouterLink} to="/register" underline="hover" sx={{ fontSize: 13 }}>Create account</Link>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </Box>
  )
}