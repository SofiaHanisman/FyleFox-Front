import { parseISO } from 'date-fns'

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Money is stored as integer pence (see db/schema.sql). */
export function formatPence(pence: number): string {
  return gbp.format(pence / 100)
}

const gbpExact = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

/** Pounds and pence, for supplier documents where every penny is checked. */
export function formatPenceExact(pence: number): string {
  return gbpExact.format(pence / 100)
}

/** "+ £85" / "− £150" for changes to an agreed price. */
export function formatSignedPence(pence: number): string {
  return `${pence < 0 ? '−' : '+'} ${formatPence(Math.abs(pence))}`
}

export function formatDate(iso: string): string {
  return date.format(parseISO(iso))
}

export function daysUntil(iso: string, from = new Date()): number {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - from.getTime()) / 86_400_000))
}
