// The one place the browser code calls a server: the public domain search API and the Supabase
// Edge Functions of the dashboard project. Addresses and payloads are the Next.js site's.
// NEXT_PUBLIC_SUPABASE_URL keeps its name (vite.config.ts envPrefix).
import { LIVE_CATALOG_URL } from '@/lib/live-catalog-url'

export const SUPABASE_URL = (import.meta.env.NEXT_PUBLIC_SUPABASE_URL || 'https://igihzeyfgwhnuiflamvn.supabase.co').replace(/\/+$/, '')
export const DOMAIN_SEARCH_ENDPOINT = 'https://api.kmerhosting.com/domain-search'

const functions = {
  campaigns: `${SUPABASE_URL}/functions/v1/dashboard-site-campaigns`,
  waitlist: `${SUPABASE_URL}/functions/v1/dashboard-newsletter/waitlist/subscribe`,
  affiliate: `${SUPABASE_URL}/functions/v1/affiliate-program`,
  partner: `${SUPABASE_URL}/functions/v1/partner-program`,
}

/** Domain search: the raw response, so the caller can read 429 Retry-After and 400. */
export function searchDomains(domains: string[], signal: AbortSignal) {
  return fetch(`${DOMAIN_SEARCH_ENDPOINT}?domains=${encodeURIComponent(domains.join(','))}`, {
    signal,
    headers: { Accept: 'application/json' },
  })
}

/** Site campaigns for one surface (promo banner); an empty list on any error status. */
export async function siteCampaigns<T>(surface: string): Promise<T[]> {
  const response = await fetch(`${functions.campaigns}?surface=${surface}`)
  const payload = (response.ok ? await response.json() : { campaigns: [] }) as { campaigns?: T[] }
  return payload.campaigns || []
}

type ErrorPayload = { error?: string | { message?: string } }

/**
 * POST JSON to a form endpoint; throws with the endpoint's error text (or `fallback`) when it
 * fails. The waitlist answers {"error": "..."}, the programs {"error": {"message": "..."}}.
 */
async function postForm(url: string, body: unknown, fallback: string, readError: (payload: ErrorPayload) => string | undefined) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(readError(payload) || fallback)
  return payload as Record<string, unknown>
}

const errorText = (payload: ErrorPayload) => (typeof payload?.error === 'string' ? payload.error : undefined)
const errorMessage = (payload: ErrorPayload) => (typeof payload?.error === 'object' ? payload.error?.message : undefined)

export const joinWaitlist = (body: unknown, fallback: string) => postForm(functions.waitlist, body, fallback, errorText)
export const applyAffiliate = (body: unknown, fallback: string) => postForm(functions.affiliate, body, fallback, errorMessage)
export const applyPartner = (body: unknown, fallback: string) => postForm(functions.partner, body, fallback, errorMessage)

/** Invoice or receipt check against the public catalog function: the status and the JSON body. */
export async function verifyDocument(documentId: string, signal: AbortSignal) {
  const response = await fetch(`${LIVE_CATALOG_URL}?document=${encodeURIComponent(documentId)}`, {
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    headers: { accept: 'application/json' },
  })
  return { status: response.status, ok: response.ok, body: await response.json() }
}

/** Migration request of /migrate, through this site's own server. Never throws: see sendAbuseReport. */
export async function sendMigrationRequest(request: Record<string, unknown>): Promise<{ status: number; reference?: string; code?: string; field?: string }> {
  try {
    const response = await fetch('/api/migration-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(30_000),
    })
    const body = (await response.json().catch(() => null)) as { reference?: string; error?: { code?: string; field?: string } } | null
    if (response.ok && body?.reference) return { status: response.status, reference: body.reference }
    return response.status === 422 ? { status: 422, ...body?.error } : { status: response.status }
  } catch {
    return { status: 0 }
  }
}

/** Progress of a migration request. Empty when it cannot be read. */
export async function migrationProgress(reference: string, key: string): Promise<{ state?: string; updated?: string }> {
  try {
    const response = await fetch(`/api/migration-requests/${encodeURIComponent(reference)}?key=${encodeURIComponent(key)}`, { cache: 'no-store', signal: AbortSignal.timeout(30_000) })
    return response.ok ? await response.json() : {}
  } catch {
    return {}
  }
}

/**
 * Abuse report of /abuse, through this site's own server. Never throws: the reference when it was
 * received, or the status (0 without an answer) and the field to correct.
 */
export async function sendAbuseReport(report: Record<string, unknown>): Promise<{ status: number; reference?: string; field?: string }> {
  try {
    const response = await fetch('/api/abuse-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(report),
      signal: AbortSignal.timeout(30_000),
    })
    const body = (await response.json().catch(() => null)) as { reference?: string; error?: { field?: string } } | null
    if (response.status === 201 && body?.reference) return { status: 201, reference: body.reference }
    return { status: response.status, field: response.status === 422 ? body?.error?.field : undefined }
  } catch {
    return { status: 0 }
  }
}
