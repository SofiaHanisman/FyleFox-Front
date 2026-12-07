import { useState, type ReactNode } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Building2, Menu, Plus, RefreshCw, Wallet } from 'lucide-react'

import { Logo } from '../../auth/components/AuthLayout'
import { useCurrentUser, useLogout } from '../../auth/hooks'
import { formatDate, formatPence, formatSignedPence } from '../../../lib/format'
import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { InvoiceCheckCard } from '../../homeowner/components/InvoiceCheckCard'
import { MessagesCard } from '../../homeowner/components/MessagesCard'
import { MoneySummary } from '../../homeowner/components/MoneySummary'
import { ProjectProgress } from '../../homeowner/components/ProjectProgress'
import { ProjectCreateForm, ProjectEntryDialog, StartWorkButton } from '../../homeowner/components/ProjectForms'
import { RowList, SectionCard } from '../../homeowner/components/SectionCard'
import { UpcomingEvents } from '../../homeowner/components/UpcomingEvents'
import type { PropertySummary } from '../api'
import { useLandlordOverview } from '../hooks'
import { PropertyDialog } from '../components/PropertyDialog'

const SIDEBAR_WIDTH = 250

const STATUS_LABELS: Record<string, string> = {
  requesting_quotes: 'Requesting quotes', comparing: 'Comparing quotes', agreed: 'Quote accepted',
  in_progress: 'In progress', invoiced: 'Final invoice', paid: 'Paid', closed: 'Closed', cancelled: 'Cancelled',
}

const sections = [
  { href: '#overview', label: 'Overview' },
  { href: '#properties', label: 'Properties' },
  { href: '#jobs', label: 'Jobs & invoices' },
  { to: '/messages', label: 'Messages' },
  { to: '/quotes', label: 'Quotes & comparison' },
  { to: '/documents', label: 'Documents' },
  { to: '/reminders', label: 'Reminders' },
  { to: '/traders', label: 'Traders' },
  { to: '/compliance', label: 'Compliance hub' },
  { to: '/tax', label: 'Tax & exports' },
  { to: '/plans', label: 'Plans & billing' },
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
        component="a"
        href="#jobs"
        variant="contained"
        fullWidth
        onClick={onNavigate}
        sx={{ justifyContent: 'flex-start', mb: 3 }}
      >
        Jobs & invoices
      </Button>
      <Box component="nav" aria-label="Landlord dashboard">
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {sections.map((section, index) => (
            <ListItemButton
              key={section.label}
              {...('to' in section ? { component: RouterLink, to: section.to } : { component: 'a', href: section.href })}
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

function PropertyTile({ property, onSelect }: { property: PropertySummary; onSelect: () => void }) {
  return (
    <Paper variant="outlined" sx={{ overflow: 'hidden', borderRadius: '8px', minWidth: 0 }}>
      <Box
        sx={{
          px: 1.5, pt: 1.5, color: tokens.orange,
        }}
      >
        <Building2 size={24} aria-hidden="true" />
      </Box>
      <Stack spacing={0.75} sx={{ p: 1.5 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 700, overflowWrap: 'anywhere' }}>
          {property.address}
        </Typography>
        <Typography sx={{ fontSize: 12, color: tokens.muted }}>{property.propertyType ?? 'Property type not set'}{property.bedrooms !== null ? ` · ${property.bedrooms} bedrooms` : ''}</Typography>
        <Typography sx={{ fontSize: 12, color: tokens.body }}>
          {property.openJobs ? `${property.openJobs} open ${property.openJobs === 1 ? 'job' : 'jobs'}` : 'No open jobs'} · Spent {formatPence(property.spendPence)} this tax year
        </Typography>
        <Button component="a" href="#jobs" onClick={onSelect} variant="outlined" size="small" sx={{ alignSelf: 'flex-start', minHeight: 34, px: 1.25, py: 0.5, fontSize: 12 }}>
          View jobs
        </Button>
      </Stack>
    </Paper>
  )
}

function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
      <Typography component="h2" sx={{ fontSize: 18, fontWeight: 750 }}>{title}</Typography>
      {action}
    </Stack>
  )
}

export function LandlordDashboardPage() {
  const { data: user } = useCurrentUser()
  const { data: overview, isPending, isError, error, refetch } = useLandlordOverview()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [propertyFilter, setPropertyFilter] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [propertyDialogOpen, setPropertyDialogOpen] = useState(false)
  const [projectDialogOpen, setProjectDialogOpen] = useState(false)
  const [entryMode, setEntryMode] = useState<'change' | 'payment' | null>(null)
  const query = search.trim().toLowerCase()

  if (isPending) return <Box sx={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}><CircularProgress aria-label="Loading your portfolio" /></Box>
  if (isError || !overview) return <Stack spacing={2} sx={{ p: 4 }}><Alert severity="error">{getErrorMessage(error, 'Could not load your portfolio.')}</Alert><Button startIcon={<RefreshCw size={18} />} onClick={() => void refetch()}>Try again</Button></Stack>

  const properties = overview.properties
  const filteredProperties = properties.filter((property) => `${property.address} ${property.propertyType ?? ''}`.toLowerCase().includes(query))
  const filteredProjects = overview.projects.filter((project) => (!propertyFilter || project.propertyId === propertyFilter)
    && `${project.location ?? ''} ${project.title} ${project.traderName ?? ''} ${STATUS_LABELS[project.status] ?? project.status}`.toLowerCase().includes(query))
  const filteredJobs = filteredProjects.map((project) => ({ id: project.id, property: project.location ?? 'Property not set', title: project.title,
    status: STATUS_LABELS[project.status] ?? project.status, due: project.completionDueOn ? formatDate(project.completionDueOn) : 'Not set', quotePence: project.acceptedQuotePence }))
  const filteredTraders = overview.traders.filter((trader) => `${trader.name} ${trader.trade ?? ''}`.toLowerCase().includes(query))
  const selectedProject = filteredProjects.find((project) => project.id === selectedProjectId) ?? filteredProjects[0]
  const largestSpend = Math.max(1, ...properties.map((property) => property.spendPence))
  const repairSpend = properties.map((property) => ({ id: property.id, property: property.address, amount: formatPence(property.spendPence), value: property.spendPence / largestSpend * 100 }))
  const selectProject = (projectId: string) => { setPropertyFilter(''); setSearch(''); setSelectedProjectId(projectId); setEntryMode(null) }

  return (
    <Box sx={{ minHeight: '100svh', display: 'flex', bgcolor: '#FBFAF7' }}>
      {propertyDialogOpen && <PropertyDialog onClose={() => setPropertyDialogOpen(false)} />}
      <Dialog open={projectDialogOpen} onClose={() => setProjectDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New property job</DialogTitle>
        <DialogContent sx={{ pb: 3 }}>
          {projectDialogOpen && <ProjectCreateForm title={null}
            properties={[...properties].sort((first, second) => Number(second.id === propertyFilter) - Number(first.id === propertyFilter))}
            onCreated={(project) => { selectProject(project.id); setProjectDialogOpen(false) }} />}
        </DialogContent>
      </Dialog>
      {selectedProject && <ProjectEntryDialog key={`${selectedProject.id}-${entryMode}`} projectId={selectedProject.id} mode={entryMode} onClose={() => setEntryMode(null)} />}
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
          <IconButton aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={24} /></IconButton>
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
                {properties.length} properties · {overview.openJobs} open jobs · tax year {overview.taxYear}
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
              <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setProjectDialogOpen(true)} sx={{ whiteSpace: 'nowrap' }}>
                New property job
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
                <strong>Compliance:</strong> {overview.certificatesDue} certificates due or expired · {overview.repairTimers} repair response timers · {overview.propertiesBelowEpcC} properties with recorded EPC below C
              </Typography>
            </Stack>
            {overview.certificates.length === 0 ? <Typography sx={{ fontSize: 12, color: tokens.muted, mt: 1 }}>No certificates recorded</Typography> : (
              <Stack spacing={0.75} sx={{ mt: 1.5 }}>
                {overview.certificates.map((certificate) => <Typography key={certificate.id} sx={{ fontSize: 12, color: tokens.body }}>
                  {certificate.address} · {certificate.certType.replaceAll('_', ' ').toUpperCase()} · {certificate.expiresOn ? `expires ${formatDate(certificate.expiresOn)}` : 'Expiry not set'}{certificate.epcRating ? ` · EPC ${certificate.epcRating}` : ''}
                </Typography>)}
              </Stack>
            )}
          </Paper>

          <Box id="properties" sx={{ scrollMarginTop: 18, mb: 2.5 }}>
            <SectionHeading
              title="Properties"
              action={<Typography sx={{ color: tokens.muted, fontSize: 13 }}>{filteredProperties.length} shown</Typography>}
            />
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 1.75 }}>
              {filteredProperties.map((property) => <PropertyTile key={property.id} property={property} onSelect={() => { setPropertyFilter(property.id); setSelectedProjectId(null); setSearch(''); setEntryMode(null) }} />)}
              <Button
                onClick={() => setPropertyDialogOpen(true)}
                startIcon={<Building2 size={20} />}
                variant="outlined"
                sx={{ minHeight: 160, borderStyle: 'dashed', borderRadius: '8px', color: tokens.ink, '&:hover': { borderStyle: 'dashed' } }}
              >
                Add property
              </Button>
              {filteredProperties.length === 0 && (
                <Typography sx={{ gridColumn: '1 / -1', py: 3, color: tokens.muted }}>{properties.length ? `No properties match "${search}".` : 'No properties yet'}</Typography>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: '1.1fr 0.9fr' }, gap: 2.25, alignItems: 'start' }}>
            <Paper id="actions" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderColor: tokens.ink, borderRadius: '8px' }}>
              <SectionHeading title="Action Centre · needs your attention" />
              <Stack spacing={1.25}>
                {overview.actions.length === 0 && <Typography sx={{ fontSize: 13, color: tokens.muted }}>No open actions</Typography>}
                {overview.actions.map((item) => (
                  <Box key={item.id} sx={{ borderBottom: `1px solid ${tokens.border}`, py: 1.5 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.4 }}>{item.title}</Typography>
                    <Typography sx={{ fontSize: 12, color: tokens.body, mt: 0.5, mb: 1.25 }}>{item.detail}</Typography>
                    {item.projectId && <Button component="a" href="#jobs" onClick={() => selectProject(item.projectId!)} variant="outlined" size="small">Open job</Button>}
                  </Box>
                ))}
              </Stack>
            </Paper>

            <Stack spacing={2.25}>
              <Paper id="tax" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: '8px' }}>
                <SectionHeading
                  title="Recorded payments this tax year"
                  action={<Typography sx={{ color: tokens.muted, fontSize: 12 }}>{overview.taxYear}</Typography>}
                />
                <Typography sx={{ fontSize: 30, lineHeight: 1.1, fontWeight: 750, mb: 2 }}>{formatPence(overview.paidThisTaxYearPence)}</Typography>
                <Stack spacing={1.25}>
                  {repairSpend.map((item) => (
                    <Stack key={item.id} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Typography sx={{ width: 100, flexShrink: 0, color: tokens.body, fontSize: 12, overflowWrap: 'anywhere' }}>{item.property}</Typography>
                      <Box sx={{ flex: 1, height: 10, bgcolor: '#F1EEE8', borderRadius: 5, overflow: 'hidden' }}>
                        <Box sx={{ width: `${item.value}%`, height: '100%', bgcolor: tokens.orange, borderRadius: 5 }} />
                      </Box>
                      <Typography sx={{ textAlign: 'right', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>{item.amount}</Typography>
                    </Stack>
                  ))}
                </Stack>
                <Typography sx={{ mt: 2, fontSize: 12, color: tokens.muted }}>Confirmed repair-category payments: {formatPence(overview.repairSpendPence)}</Typography>
              </Paper>

              <Paper id="traders" variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: '8px', scrollMarginTop: 16 }}>
                <SectionHeading title="Your traders" />
                <Stack>
                  {filteredTraders.map((trader, index) => (
                    <Stack
                      key={trader.id}
                      direction={{ xs: 'column', sm: 'row' }}
                      sx={{ py: 1.2, gap: 0.5, justifyContent: 'space-between', borderBottom: index === filteredTraders.length - 1 ? 0 : `1px solid ${tokens.border}` }}
                    >
                      <Box>
                        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{trader.name}</Typography>
                        <Typography sx={{ fontSize: 11, color: tokens.muted }}>{trader.trade ?? 'Trade not recorded'} · {trader.jobs} {trader.jobs === 1 ? 'job' : 'jobs'}</Typography>
                      </Box>
                      <Typography sx={{ fontSize: 12, color: trader.invoicesToReview ? tokens.orangeDark : tokens.muted }}>
                        {trader.invoicesToReview ? `${trader.invoicesToReview} ${trader.invoicesToReview === 1 ? 'invoice' : 'invoices'} to review` : 'No invoices to review'}
                      </Typography>
                    </Stack>
                  ))}
                  {filteredTraders.length === 0 && <Typography sx={{ py: 2, color: tokens.muted, fontSize: 13 }}>{query ? `No traders match "${search}".` : 'No traders yet'}</Typography>}
                </Stack>
              </Paper>
              <UpcomingEvents reminders={overview.events} completionDueOn={null} />
              <MessagesCard />
            </Stack>
          </Box>

          <Box id="jobs" sx={{ mt: 3, scrollMarginTop: 80 }}>
            <SectionHeading
              title="Jobs & invoices"
              action={<Button variant="outlined" size="small" startIcon={<Plus size={16} />} onClick={() => setProjectDialogOpen(true)}>New job</Button>}
            />
            <TextField label="Filter by property" select size="small" fullWidth value={propertyFilter}
              onChange={(event) => { setPropertyFilter(event.target.value); setSelectedProjectId(null); setEntryMode(null) }} sx={{ mb: 2, maxWidth: 420 }}>
              <MenuItem value="">All properties</MenuItem>
              {properties.map((property) => <MenuItem key={property.id} value={property.id}>{property.address}</MenuItem>)}
            </TextField>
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
                    <Box component="tr" key={job.id} sx={{ bgcolor: selectedProject?.id === job.id ? tokens.cream : 'transparent', '& td': { py: 1.5, px: 1, borderBottom: `1px solid ${tokens.border}`, fontSize: 13 } }}>
                      <Box component="td" sx={{ fontWeight: 700 }}><Button variant="text" size="small" onClick={() => { setSelectedProjectId(job.id); setEntryMode(null) }} sx={{ p: 0, minHeight: 36, textAlign: 'left' }}>{job.title}</Button></Box>
                      <Box component="td">{job.property}</Box>
                      <Box component="td"><Chip label={job.status} size="small" sx={{ height: 24, bgcolor: tokens.orangeSoft, color: tokens.orangeDark, fontSize: 11 }} /></Box>
                      <Box component="td" sx={{ whiteSpace: 'nowrap' }}>{job.due}</Box>
                      <Box component="td" sx={{ textAlign: 'right', fontWeight: 700 }}>{job.quotePence === null ? 'Not recorded' : formatPence(job.quotePence)}</Box>
                    </Box>
                  ))}
                  {filteredJobs.length === 0 && (
                    <Box component="tr"><Box component="td" colSpan={5} sx={{ py: 2, color: tokens.muted, fontSize: 13 }}>{query ? `No jobs match "${search}".` : 'No jobs for this selection'}</Box></Box>
                  )}
                </Box>
              </Box>
            </Box>
            {selectedProject && (
              <Stack spacing={2.5} sx={{ mt: 3 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                  <Box>
                    <Typography component="h2" sx={{ fontSize: 21, fontWeight: 750 }}>{selectedProject.title}</Typography>
                    <Typography sx={{ fontSize: 13, color: tokens.muted }}>{selectedProject.location ?? 'Property not set'} · {selectedProject.traderName ?? 'Trader not recorded'}</Typography>
                  </Box>
                  <Button variant="outlined" startIcon={<Wallet size={18} />} onClick={() => setEntryMode('payment')}>Record payment</Button>
                </Stack>
                {selectedProject.stage && <ProjectProgress stage={selectedProject.stage} />}
                {(selectedProject.stage === 'quote_accepted' || selectedProject.stage === 'deposit_paid') && <StartWorkButton projectId={selectedProject.id} />}
                <MoneySummary project={selectedProject} />
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', xl: '1.2fr 1fr' }, gap: 2.5, alignItems: 'start' }}>
                  <InvoiceCheckCard key={selectedProject.id} project={selectedProject} />
                  <SectionCard title="Agreed changes" action={<Button size="small" variant="outlined" startIcon={<Plus size={16} />} onClick={() => setEntryMode('change')}>Log a change</Button>}>
                    {selectedProject.changes.length === 0 && <Typography sx={{ fontSize: 13, color: tokens.muted }}>No agreed changes</Typography>}
                    <RowList rows={selectedProject.changes.map((change) => ({ id: change.id, label: `${change.description} · ${formatDate(change.agreedOn)}`, value: <strong style={{ whiteSpace: 'nowrap' }}>{formatSignedPence(change.amountPence)}</strong> }))} />
                  </SectionCard>
                </Box>
              </Stack>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}