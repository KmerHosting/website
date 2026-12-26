// Addresses typed in the abuse report form: one URL, domain or IP per line. People and security
// tools often write them "defanged" (hxxps://example[.]com) so that nobody opens them by mistake.

export const MAX_TARGETS = 20
export const MAX_TARGET_LENGTH = 500

/** The address as it is really written: hxxps://a[.]b(dot)c -> https://a.b.c. */
export function refang(value: string) {
  return value
    .trim()
    .replace(/^[<"'`]+|[>"'`,;]+$/g, '')
    .replace(/\s*(?:\[\.\]|\(\.\)|\{\.\}|\[dot\]|\(dot\)|\{dot\})\s*/gi, '.')
    .replace(/\[:\/\/\]/g, '://')
    .replace(/\[:\]/g, ':')
    .replace(/\[\/\]/g, '/')
    .replace(/^h(?:xx|\*\*|XX)p(s?)(?=:)/i, 'http$1')
    .replace(/^fxp(?=:)/i, 'ftp')
    .trim()
}

/** Every line once, normalised, without the empty ones. */
export function parseTargets(text: string) {
  return [...new Set(text.split(/[\r\n]+/).map(refang).filter(Boolean))]
}

export function isTarget(value: string) {
  if (value.length > MAX_TARGET_LENGTH || /\s/.test(value)) return false
  const hasScheme = /^(?:https?|ftp):\/\//i.test(value)
  if (!hasScheme && value.includes('://')) return false
  const bareIpv6 = !hasScheme && /^[0-9a-f:.]+$/i.test(value) && value.split(':').length > 2
  let url: URL
  try {
    url = new URL(hasScheme ? value : bareIpv6 ? `http://[${value}]` : `http://${value}`)
  } catch {
    return false
  }
  if (!hasScheme && url.username) return false
  if (url.hostname.startsWith('[')) return true
  // "1234" would be read as an IPv4 address: the text itself needs a dot in its host name.
  const typedHost = value.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0]
  return /[.。]/.test(typedHost) && /^[a-z0-9_-]+(?:\.[a-z0-9_-]+)+\.?$/i.test(url.hostname)
}
