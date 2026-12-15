// Referral and affiliate attribution. kmerhosting.com keeps ?ref=CODE in a first-party cookie
// (set in proxy.ts) and puts it on every link that leads to the dashboard (components/ref-links.tsx),
// so a code survives browsing before the visitor signs up.
export const REF_COOKIE = 'kh_ref'
export const REF_MAX_AGE = 60 * 60 * 24 * 60
export const REF_PATTERN = /^[A-Za-z0-9]{4,20}$/

export function cleanRef(value: string | null | undefined): string | null {
  const code = (value || '').trim()
  return REF_PATTERN.test(code) ? code.toUpperCase() : null
}

// Optional link name of an affiliate link (?sub=cameroon-telegram), kept next to the code so the
// affiliate sees which community brought the customer. A new code without a sub clears it.
export const SUB_COOKIE = 'kh_ref_sub'
export const SUB_PATTERN = /^[a-z0-9][a-z0-9_-]{0,39}$/

export function cleanSub(value: string | null | undefined): string | null {
  const sub = (value || '').trim().toLowerCase()
  return SUB_PATTERN.test(sub) ? sub : null
}
