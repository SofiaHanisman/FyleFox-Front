import { api, getStatus } from '../../lib/api'

export type AccountType = 'homeowner' | 'landlord' | 'business'

export interface User {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  location_city: string | null
  location_postcode: string | null
  location_country: string | null
  business_name: string | null
  company_registration_number: string | null
  vat_number: string | null
  properties_managed: number | null
  account_type: AccountType
  created_at: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  full_name: string
  email: string
  password: string
  account_type: AccountType
  phone?: string
  location_city?: string
  location_postcode?: string
  location_country?: string
  business_name?: string
  company_registration_number?: string
  vat_number?: string
  properties_managed?: number
}

export async function login(input: LoginInput): Promise<User> {
  const { data } = await api.post<User>('/auth/login', input)
  return data
}

export async function register(input: RegisterInput): Promise<User> {
  const { data } = await api.post<User>('/auth/register', input)
  return data
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

/** The signed-in user, or null when there is no valid session. */
export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const { data } = await api.get<User>('/auth/me')
    return data
  } catch (error) {
    if (getStatus(error) === 401) return null
    throw error
  }
}
