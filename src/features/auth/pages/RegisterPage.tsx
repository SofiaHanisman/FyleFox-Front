import { useState, type FormEvent } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormLabel,
  Link,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'

import { getErrorMessage } from '../../../lib/api'
import { tokens } from '../../../theme'
import type { AccountType } from '../api'
import { AuthLayout } from '../components/AuthLayout'
import { PasswordField } from '../components/PasswordField'
import { useRegister } from '../hooks'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FieldErrors = Partial<Record<'full_name' | 'email' | 'password' | 'confirm', string>>

const ACCOUNT_COPY: Record<AccountType, string> = {
  homeowner: 'Check quotes for a job at home, compare traders and check the final invoice.',
  landlord: 'Keep every quote, invoice and receipt organised by property, ready for tax time.',
}

export function RegisterPage() {
  const navigate = useNavigate()
  const registerMutation = useRegister()

  const [accountType, setAccountType] = useState<AccountType>('homeowner')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}
    if (!fullName.trim()) next.full_name = 'Enter your name'
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address'
    if (password.length < 8) next.password = 'Use at least 8 characters'
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      next.password = 'Include at least one letter and one number'
    if (confirm !== password) next.confirm = 'Passwords don’t match'
    return next
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    registerMutation.mutate(
      { full_name: fullName.trim(), email: email.trim(), password, account_type: accountType },
      { onSuccess: () => navigate('/', { replace: true }) },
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
        {registerMutation.isError && (
          <Alert severity="error" role="alert">
            {getErrorMessage(registerMutation.error)}
          </Alert>
        )}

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

        <Box>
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
          <Typography sx={{ mt: 1.5, fontSize: 13, color: tokens.muted, textAlign: 'center' }}>
            By creating an account you agree to our <Link href="#">Terms</Link> and{' '}
            <Link href="#">Privacy policy</Link>.
          </Typography>
        </Box>
      </Stack>
    </AuthLayout>
  )
}
