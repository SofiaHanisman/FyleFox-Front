import { useMemo, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import {
  Box,
  Button,
  Chip,
  Drawer,
  Link,
  List,
  ListItemButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { Logo } from '../../auth/components/AuthLayout'
import { useCurrentUser, useLogout } from '../../auth/hooks'
import { formatPence } from '../../../lib/format'
import { tokens } from '../../../theme'

const SIDEBAR_WIDTH = 250

const properties = [
  {
    id: 'high-street',
    address: 'Flat 2, 14 High St',
    type: 'Two-bedroom flat',
    openJobs: 2,
    spendPence: 384500,
    action: 'Invoice to check',
    searchTerms: 'boiler plumber invoice heating',
  },
  {
    id: 'park-road',
    address: '22 Park Road',
    type: 'Terraced house',
    openJobs: 1,
    spendPence: 216000,
    action: 'Comparing quotes',
    searchTerms: 'roof roofer repair quotes',
  },
  {
    id: 'mill-lane',
    address: '5 Mill Lane',
    type: 'Semi-detached house',
    openJobs: 0,
    spendPence: 94000,
    action: 'All clear',
    searchTerms: 'gas safety certificate',
  },
]

const attentionItems = [
  {
    label: 'CHECK BEFORE YOU PAY · FLAT 2, 14 HIGH ST',
    title: 'Plumber invoice is £184 over the agreed quote',
    detail: 'A call-out fee was added that was not listed.',
    action: 'Review invoice',
    to: '/quotes',
  },
  {
    label: 'GET A BETTER DEAL · 22 PARK ROAD',
    title: 'Roof repair quote is above your previous job',
    detail: 'Compare the scope and price before choosing a trader.',
    action: 'Compare quotes',
    to: '/quotes',
  },
  {
    label: 'KEEP IT ON TRACK · 5 MILL LANE',
    title: 'Gas safety certificate due in 14 days',
    detail: 'Add a reminder or arrange the inspection.',
    action: 'View compliance',
    to: '#compliance',
  },
]

const traders = [
  { name: 'Hughes Heating', trade: 'Plumbing & heating', jobs: 4, issues: '1 invoice to review' },
  { name: 'Northline Roofing', trade: 'Roofing', jobs: 3, issues: 'No open issues' },
  { name: 'Bright Spark Electrical', trade: 'Electrical', jobs: 2, issues: 'No open issues' },
]

const openJobs = [
  { property: 'Flat 2, 14 High St', title: 'Boiler replacement', status: 'In progress', due: '11 Dec 2026', quotePence: 320000 },
  { property: '22 Park Road', title: 'Roof repair', status: 'Comparing quotes', due: '18 Dec 2026', quotePence: 485000 },
  { property: '5 Mill Lane', title: 'Hallway repaint', status: 'Requesting quotes', due: '22 Dec 2026', quotePence: 78000 },
]

const repairSpend = [
  { property: '14 High St', amount: '£3,845', value: 78 },
  { property: 'Park Road', amount: '£2,160', value: 44 },
  { property: 'Mill Lane', amount: '£940', value: 20 },
]

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'properties', label: 'Properties' },
  { id: 'jobs', label: 'Jobs & invoices' },
  { id: 'traders', label: 'Traders' },
  { id: 'compliance', label: 'Compliance hub' },
  { id: 'tax', label: 'Tax & exports' },
]

function SidebarContent({ onNavigate }: { onNavigate: () => void }) {
  const { data: user } = useCurrentUser()
  const logoutMutation = useLogout()
  const navigate = useNavigate()

  const handleLogout = () =>
    logoutMutation.mutate(undefined, { onSuccess: () => navigate('/login', { replace: true }) })

  return (
    <Stack sx={{ height: '100%', p: 2.25 }}>
      <Box sx={{ px: 0.75, mb: 3 }}>
        <Logo />
      </Box>
      <Button
        component={RouterLink}
        to="/documents"
        variant="contained"
        fullWidth
        onClick={onNavigate}
        sx={{ justifyContent: 'flex-start', mb: 3 }}
      >
        + Add quote or invoice
      </Button>
      <Box component="nav" aria-label="Landlord dashboard">
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {sections.map((section, index) => (
            <ListItemButton
              key={section.id}
              component="a"
              href={`#${section.id}`}
              onClick={onNavigate}
              sx={{
                borderRadius: '8px',
                py: 1.15,
                fontSize: 14,
                color: tokens.ink,
                bgcolor: index === 0 ? tokens.orangeSoft : 'transparent',
                fontWeight: index === 0 ? 700 : 500,
                '&:hover': { bgcolor: tokens.cream },
              }}
            >
              {section.label}
              {section.id === 'compliance' && (
                <Chip label="PRO" size="small" sx={{ ml: 'auto', height: 20, fontSize: 10, fontWeight: 800 }} />
              )}
            </ListItemButton>
          ))}
        </List>
      </Box>
      <Box sx={{ flex: 1 }} />
      <Box sx={{ borderTop: `1px solid ${tokens.border}`, pt: 2 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 14 }} noWrap>
          {user?.full_name ?? 'Your account'}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted, mb: 1.25 }} noWrap>
          {user?.email}
        </Typography>
        <Button variant="outlined" fullWidth onClick={handleLogout} disabled={logoutMutation.isPending}>
          Log out
        </Button>
      </Box>
    </Stack>
  )
}

function PropertyTile({ property }: { property: (typeof properties)[number] }) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden', borderRadius: '8px', minWidth: 0 }}>
      <Box
        sx={{
          height: 96,
          display: 'grid',
          placeItems: 'center',
          bgcolor: '#F1EEE8',
          backgroundImage: 'repeating-linear-gradient(45deg, #F1EEE8 0 10px, #EAE6DE 10px 20px)',
          color: tokens.muted,
          fontSize: 12,
        }}
      >
        Property photo
      </Box>
      <Stack spacing={0.75} sx={{ p: 1.5 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 2 }}>
          {property.address}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>{property.type}</Typography>
        <Typography sx={{ fontSize: 12, color: tokens.body }}>
          {property.openJobs ? `${property.openJobs} open jobs` : 'No open jobs'} · Spent {formatPence(property.spendPence)} this year
        </Typography>
        <Button component="a" href="#jobs" variant="outlined" size="small" sx={{ alignSelf: 'flex-start', minHeight: 34, px: 1.25, py: 0.5, fontSize: 12 }}>
          {property.action}
        </Button>
      </Stack>
    </Paper>
  )
}

function SectionHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
      <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>{title}</Typography>
      {action}
    </Stack>
  )
}

export function LandlordDashboardPage() {
  const { data: user } = useCurrentUser()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()

  const filteredProperties = useMemo(
    () => properties.filter((property) => `${property.address} ${property.type} ${property.searchTerms}`.toLowerCase().includes(query)),
    [query],
  )
  const filteredJobs = useMemo(
    () => openJobs.filter((job) => `${job.property} ${job.title} ${job.status}`.toLowerCase().includes(query)),
    [query],
  )
  const filteredTraders = useMemo(
    () => traders.filter((trader) => `${trader.name} ${trader.trade}`.toLowerCase().includes(query)),
    [query],
  )

  return (
    <Box sx={{ minHeight: '100svh', display: 'flex', bgcolor: '#FBFAF7' }}>
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          borderRight: `1px solid ${tokens.border}`,
          bgcolor: '#FFFFFF',
        }}
      >
        <Box sx={{ position: 'sticky', top: 0, height: '100svh' }}>
          <SidebarContent onNavigate={() => {}} />
        </Box>
      </Box>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, bgcolor: '#FFFFFF' } }}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box component="main" id="overview" sx={{ flex: 1, minWidth: 0 }}>
        <Box
          component="header"
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            position: 'sticky',
            top: 0,
            zIndex: 2,
            px: 2,
            py: 1,
            bgcolor: '#FFFFFF',
            borderBottom: `1px solid ${tokens.border}`,
          }}
        >
          <Logo />
          <Button variant="outlined" onClick={() => setMobileOpen(true)}>Menu</Button>
        </Box>
        <Box sx={{ maxWidth: 1500, mx: 'auto', px: { xs: 2, sm: 3, lg: 4 }, py: { xs: 2.5, md: 3.5 } }}>
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            sx={{ alignItems: { lg: 'flex-end' }, justifyContent: 'space-between', gap: 2, mb: 2.5 }}
          >
            <Box>
              <Typography sx={{ color: tokens.muted, fontSize: 13, mb: 0.5 }}>
                {user?.full_name ? `Welcome back, ${user.full_name}` : 'Landlord workspace'}
              </Typography>
              <Typography component="h1" sx={{ fontSize: { xs: 27, sm: 32 }, lineHeight: 1.15, fontWeight: 750 }}>
                Your properties
              </Typography>
              <Typography sx={{ color: tokens.muted, fontSize: 14, mt: 0.5 }}>
                3 properties · 3 open jobs · tax year 2026/27
              </Typography>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', lg: 'auto' } }}>
              <TextField
                label="Search"
                placeholder="Property, trader or job..."
                size="small"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                sx={{ width: { xs: '100%', sm: 280 }, bgcolor: '#FFFFFF' }}
              />
              <Button component={RouterLink} to="/documents" variant="contained" sx={{ whiteSpace: 'nowrap' }}>
                + Add quote or invoice
              </Button>
            </Stack>
          </Stack>

          <Paper
            id="compliance"
            variant="outlined"
            sx={{ p: { xs: 1.75, sm: 2 }, mb: 2.5, borderColor: tokens.ink, borderRadius: '8px', scrollMarginTop: 16 }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', gap: 1 }}>
              <Typography sx={{ fontSize: 13, color: tokens.body, lineHeight: 1.5 }}>
                <strong>Compliance:</strong> 1 certificate due soon · 1 repair timer running · 1 property below EPC C
              </Typography>
              <Link href="#compliance" sx={{ whiteSpace: 'nowrap', fontSize: 13 }}>Open Compliance hub →</Link>
            </Stack>
          </Paper>

          <Box id="properties" sx={{ scrollMarginTop: 18, mb: 2.5 }}>
            <SectionHeading
              title="Properties"
              action={<Typography sx={{ color: tokens.muted, fontSize: 13 }}>{filteredProperties.length} shown</Typography>}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 1.75 }}>
              {filteredProperties.map((property) => <PropertyTile key={property.id} property={property} />)}
              <Button
                component={RouterLink}
                to="/projects/new"
                variant="outlined"
                sx={{ minHeight: 200, borderStyle: 'dashed', borderRadius: '8px', color: tokens.ink, '&:hover': { borderStyle: 'dashed' } }}
              >
                + Add property
              </Button>
              {filteredProperties.length === 0 && (
                <Typography sx={{ gridColumn: '1 / -1', py: 3, color: tokens.muted }}>No properties match “{search}”.</Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: '1.1fr 0.9fr' }, gap: 2.25, alignItems: 'start' }}>
            <Paper id="actions" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderColor: tokens.ink, borderRadius: '8px' }}>
              <SectionHeading title="Action Centre · needs your attention" />
              <Stack spacing={1.25}>
                {attentionItems.map((item) => (
                  <Box key={item.title} sx={{ border: `1px solid ${tokens.border}`, borderRadius: '8px', p: 1.75, bgcolor: '#FFFFFF' }}>
                    <Typography sx={{ fontSize: 10, letterSpacing: '0.04em', fontWeight: 800, color: tokens.muted, mb: 0.5 }}>
                      {item.label}
                    </Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}>{item.title}</Typography>
                    <Typography sx={{ fontSize: 12, color: tokens.body, mt: 0.5, mb: 1.25 }}>{item.detail}</Typography>
                    <Button component={RouterLink} to={item.to} variant={item.action === 'Review invoice' ? 'contained' : 'outlined'} size="small">
                      {item.action}
                    </Button>
                  </Box>
                ))}
              </Stack>
            </Paper>

            <Stack spacing={2.25}>
              <Paper id="tax" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: '8px' }}>
                <SectionHeading
                  title="Repair costs this tax year"
                  action={<Typography sx={{ color: tokens.muted, fontSize: 12 }}>2026/27</Typography>}
                />
                <Typography sx={{ fontSize: 30, lineHeight: 1.1, fontWeight: 750, mb: 2 }}>£6,845</Typography>
                <Stack spacing={1.25}>
                  {repairSpend.map((item) => (
                    <Stack key={item.property} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Typography sx={{ width: 100, flexShrink: 0, color: tokens.body, fontSize: 12 }}>{item.property}</Typography>
                      <Box sx={{ flex: 1, height: 10, bgcolor: '#F1EEE8', borderRadius: 5, overflow: 'hidden' }}>
                        <Box sx={{ width: `${item.value}%`, height: '100%', bgcolor: tokens.orange, borderRadius: 5 }} />
                      </Box>
                      <Typography sx={{ width: 52, textAlign: 'right', fontWeight: 700, fontSize: 12 }}>{item.amount}</Typography>
                    </Stack>
                  ))}
                </Stack>
                <Button component={RouterLink} to="/plans" variant="outlined" size="small" sx={{ mt: 2 }}>
                  Export for tax return / accountant
                </Button>
              </Paper>

              <Paper id="traders" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: '8px', scrollMarginTop: 16 }}>
                <SectionHeading title="Your traders" />
                <Stack>
                  {filteredTraders.map((trader, index) => (
                    <Stack
                      key={trader.name}
                      direction={{ xs: 'column', sm: 'row' }}
                      sx={{ py: 1.2, gap: 0.5, justifyContent: 'space-between', borderBottom: index === filteredTraders.length - 1 ? 0 : `1px solid ${tokens.border}` }}
                    >
                      <Box>
                        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{trader.name}</Typography>
                        <Typography sx={{ fontSize: 11, color: tokens.muted }}>{trader.trade} · {trader.jobs} jobs</Typography>
                      </Box>
                      <Typography sx={{ fontSize: 12, color: trader.issues.startsWith('1') ? tokens.orangeDark : tokens.muted }}>
                        {trader.issues}
                      </Typography>
                    </Stack>
                  ))}
                  {filteredTraders.length === 0 && <Typography sx={{ py: 2, color: tokens.muted, fontSize: 13 }}>No traders match “{search}”.</Typography>}
                </Stack>
              </Paper>
            </Stack>
          </Box>

          <Paper id="jobs" variant="outlined" sx={{ mt: 2.25, p: { xs: 2, sm: 2.5 }, borderRadius: '8px', scrollMarginTop: 16 }}>
            <SectionHeading
              title="Open jobs"
              action={<Button component={RouterLink} to="/quotes" variant="outlined" size="small">View all jobs</Button>}
            />
            <Box sx={{ overflowX: 'auto' }}>
              <Box component="table" sx={{ width: '100%', minWidth: 640, borderCollapse: 'collapse', textAlign: 'left' }}>
                <Box component="thead">
                  <Box component="tr" sx={{ '& th': { py: 1, px: 1, color: tokens.muted, fontSize: 11, fontWeight: 700, borderBottom: `1px solid ${tokens.border}` } }}>
                    <Box component="th">Job</Box>
                    <Box component="th">Property</Box>
                    <Box component="th">Status</Box>
                    <Box component="th">Due</Box>
                    <Box component="th" sx={{ textAlign: 'right' }}>Quote</Box>
                  </Box>
                </Box>
                <Box component="tbody">
                  {filteredJobs.map((job) => (
                    <Box component="tr" key={job.title} sx={{ '& td': { py: 1.5, px: 1, borderBottom: `1px solid ${tokens.border}`, fontSize: 13 } }}>
                      <Box component="td" sx={{ fontWeight: 700 }}>{job.title}</Box>
                      <Box component="td">{job.property}</Box>
                      <Box component="td"><Chip label={job.status} size="small" sx={{ height: 24, bgcolor: tokens.orangeSoft, color: tokens.orangeDark, fontSize: 11 }} /></Box>
                      <Box component="td" sx={{ whiteSpace: 'nowrap' }}>{job.due}</Box>
                      <Box component="td" sx={{ textAlign: 'right', fontWeight: 700 }}>{formatPence(job.quotePence)}</Box>
                    </Box>
                  ))}
                  {filteredJobs.length === 0 && (
                    <Box component="tr"><Box component="td" colSpan={5} sx={{ py: 2, color: tokens.muted, fontSize: 13 }}>No jobs match “{search}”.</Box></Box>
                  )}
                </Box>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  )
}