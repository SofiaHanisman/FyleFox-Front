import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormLabel,
  LinearProgress,
  Link,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'

import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import { applyReferral } from '../../business/api'
import type { AccountType } from '../api'
import { AuthLayout } from '../components/AuthLayout'
import { PasswordField } from '../components/PasswordField'
import { useRegister } from '../hooks'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const optionalValue = (value: string) => value.trim() || undefined

type FieldErrors = Partial<Record<'full_name' | 'email' | 'password' | 'confirm' | 'properties_managed', string>>

const ACCOUNT_COPY: Record<AccountType, string> = {
  homeowner: 'Check quotes for a job at home, compare traders and check the final invoice.',
  landlord: 'Keep every quote, invoice and receipt organised by property, ready for tax time.',
  business: 'Check supplier invoices against purchase orders and credit notes before anyone pays.',
}
const ACCOUNT_TYPES: AccountType[] = ['homeowner', 'landlord', 'business']

export function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const registerMutation = useRegister()

  const requestedAccountType = ACCOUNT_TYPES.find((type) => type === searchParams.get('account_type'))
  const [accountType, setAccountType] = useState<AccountType>(requestedAccountType ?? 'homeowner')
  const hasBusinessDetails = accountType !== 'homeowner'
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [phone, setPhone] = useState('')
  const [locationCity, setLocationCity] = useState('')
  const [locationPostcode, setLocationPostcode] = useState('')
  const [locationCountry, setLocationCountry] = useState('United Kingdom')
  const [businessName, setBusinessName] = useState('')
  const [companyRegistrationNumber, setCompanyRegistrationNumber] = useState('')
  const [vatNumber, setVatNumber] = useState('')
  const [propertiesManaged, setPropertiesManaged] = useState('')
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') ?? '')
  const [errors, setErrors] = useState<FieldErrors>({})

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (step === 1) {
      if (!fullName.trim()) next.full_name = 'Enter your name'
      if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address'
    }
    if (step === 2 && accountType === 'landlord' && propertiesManaged.trim()) {
      const propertyCount = Number(propertiesManaged)
      if (!Number.isInteger(propertyCount) || propertyCount < 0 || propertyCount > 100000)
        next.properties_managed = 'Enter a whole number from 0 to 100,000'
    }
    if (step === 3) {
      if (password.length < 8) next.password = 'Use at least 8 characters'
      else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
        next.password = 'Include at least one letter and one number'
      if (confirm !== password) next.confirm = 'Passwords don’t match'
    }
    return next
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return
    if (step < 3) {
      setStep((current) => (current === 1 ? 2 : 3))
      return
    }

    registerMutation.mutate(
      {
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        account_type: accountType,
        phone: optionalValue(phone),
        location_city: optionalValue(locationCity),
        location_postcode: optionalValue(locationPostcode)?.toUpperCase(),
        location_country: optionalValue(locationCountry),
        business_name: hasBusinessDetails ? optionalValue(businessName) : undefined,
        company_registration_number:
          hasBusinessDetails ? optionalValue(companyRegistrationNumber) : undefined,
        vat_number: hasBusinessDetails ? optionalValue(vatNumber) : undefined,
        properties_managed:
          accountType === 'landlord' && propertiesManaged.trim() ? Number(propertiesManaged) : undefined,
      },
      {
        onSuccess: () => {
          const code = accountType === 'business' ? referralCode.trim() : ''
          if (!code) return navigate('/', { replace: true })
          // A code that can't be applied can be retried on the partners page.
          applyReferral(code)
            .then(() => navigate('/', { replace: true }))
            .catch(() => navigate('/business/partners', { replace: true }))
        },
      },
    )
  }

  return (
    <AuthLayout
      eyebrow="Create your account"
      title="Get started for free"
      subtitle="Upload a quote, see what’s missing, and check the invoice before you pay."
      headerAction={
        <Button component={RouterLink} to="/login" variant="outlined">
          Log in
        </Button>
      }
      footer={
        <>
          Already have an account?{' '}
          <Link component={RouterLink} to="/login">
            Log in
          </Link>
        </>
      }
    >
      <Stack component="form" spacing={2.5} onSubmit={handleSubmit} noValidate>
        <Box>
          <Stack direction="row" sx={{ mb: 1, justifyContent: 'space-between' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
              Step {step} of 3
            </Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              {step === 1 ? 'Your details' : step === 2 ? 'Location' : 'Password'}
            </Typography>
          </Stack>
          <LinearProgress
            aria-label="Registration progress"
            variant="determinate"
            value={(step / 3) * 100}
            sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover' }}
          />
        </Box>
        {registerMutation.isError && (
          <Alert severity="error" role="alert">
            {getErrorMessage(registerMutation.error)}
          </Alert>
        )}

        {step === 1 && <>
        <Stack spacing={1}>
          <FormLabel id="account-type-label" sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14 }}>
            I am a
          </FormLabel>
          <ToggleButtonGroup
            aria-labelledby="account-type-label"
            exclusive
            fullWidth
            value={accountType}
            onChange={(_, value: AccountType | null) => value && setAccountType(value)}
            sx={{ border: `1.5px solid ${tokens.orange}`, borderRadius: '10px', overflow: 'hidden' }}
          >
            <ToggleButton value="homeowner">Homeowner</ToggleButton>
            <ToggleButton value="landlord">Landlord</ToggleButton>
            <ToggleButton value="business">Business</ToggleButton>
          </ToggleButtonGroup>
          <Typography sx={{ fontSize: 13, color: tokens.muted }}>{ACCOUNT_COPY[accountType]}</Typography>
        </Stack>

        <TextField
          label="Full name"
          autoComplete="name"
          fullWidth
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={!!errors.full_name}
          helperText={errors.full_name}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          fullWidth
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={!!errors.email}
          helperText={errors.email}
        />
        <TextField
          label="Phone number (optional)"
          type="tel"
          autoComplete="tel"
          fullWidth
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        </>}
        {step === 2 && <>
        <Typography sx={{ mt: 0.5, fontSize: 14, fontWeight: 700 }}>Your location</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Town or city (optional)"
            autoComplete="address-level2"
            fullWidth
            value={locationCity}
            onChange={(e) => setLocationCity(e.target.value)}
          />
          <TextField
            label="Postcode (optional)"
            autoComplete="postal-code"
            fullWidth
            value={locationPostcode}
            onChange={(e) => setLocationPostcode(e.target.value)}
          />
        </Stack>
        <TextField
          label="Country"
          autoComplete="country-name"
          fullWidth
          value={locationCountry}
          onChange={(e) => setLocationCountry(e.target.value)}
        />
        {hasBusinessDetails && (
          <>
            <Typography sx={{ mt: 0.5, fontSize: 14, fontWeight: 700 }}>
              {accountType === 'landlord' ? 'Business and portfolio details (optional)' : 'Business details (optional)'}
            </Typography>
            <TextField
              label={accountType === 'landlord' ? 'Business or portfolio name' : 'Business name'}
              autoComplete="organization"
              fullWidth
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Company registration number"
                fullWidth
                value={companyRegistrationNumber}
                onChange={(e) => setCompanyRegistrationNumber(e.target.value)}
              />
              <TextField
                label="VAT number"
                fullWidth
                value={vatNumber}
                onChange={(e) => setVatNumber(e.target.value)}
              />
            </Stack>
            {accountType === 'landlord' && (
              <TextField
                label="Properties managed"
                type="number"
                fullWidth
                value={propertiesManaged}
                slotProps={{ htmlInput: { min: 0, max: 100000, step: 1 } }}
                onChange={(e) => setPropertiesManaged(e.target.value)}
                error={!!errors.properties_managed}
                helperText={errors.properties_managed}
              />
            )}
            {accountType === 'business' && (
              <TextField
                label="Accountant referral code (optional)"
                fullWidth
                value={referralCode}
                slotProps={{ htmlInput: { maxLength: 20 } }}
                onChange={(e) => setReferralCode(e.target.value)}
              />
            )}
          </>
        )}
        </>}
        {step === 3 && <>
        <PasswordField
          label="Password"
          autoComplete="new-password"
          fullWidth
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={!!errors.password}
          helperText={errors.password ?? 'At least 8 characters, with a letter and a number'}
        />
        <PasswordField
          label="Confirm password"
          autoComplete="new-password"
          fullWidth
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={!!errors.confirm}
          helperText={errors.confirm}
        />
        </>}

        {step === 1 ? (
          <Button type="submit" variant="contained" size="large" fullWidth>
            Continue
          </Button>
        ) : step === 2 ? (
          <Stack direction="row" spacing={1.5}>
            <Button
              type="button"
              variant="outlined"
              fullWidth
              onClick={() => {
                setStep(1)
                setErrors({})
              }}
            >
              Back
            </Button>
            <Button type="submit" variant="contained" size="large" fullWidth>
              Continue
            </Button>
          </Stack>
        ) : (
          <>
            <Stack direction="row" spacing={1.5}>
              <Button
                type="button"
                variant="outlined"
                fullWidth
                disabled={registerMutation.isPending}
                onClick={() => {
                  setStep(2)
                  setErrors({})
                  registerMutation.reset()
                }}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={registerMutation.isPending}
                startIcon={registerMutation.isPending ? <CircularProgress size={18} color="inherit" /> : undefined}
              >
                {registerMutation.isPending ? 'Creating account…' : 'Create account'}
              </Button>
            </Stack>
            <Typography sx={{ fontSize: 13, color: tokens.muted, textAlign: 'center' }}>
              By creating an account you agree to our <Link href="#">Terms</Link> and{' '}
              <Link component={RouterLink} to="/privacy">Privacy policy</Link>.
            </Typography>
          </>
        )}
      </Stack>
    </AuthLayout>
  )
}
