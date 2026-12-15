// The subset of Next.js Metadata the website uses, merged and printed the way Next.js 16 prints it
// (same tags, same order), so the head of every page stays as it was.

export type Title = string | { absolute: string } | { default: string; template?: string }

export type Robots = {
  index?: boolean
  follow?: boolean
  googleBot?: { index?: boolean; follow?: boolean; 'max-image-preview'?: string; 'max-snippet'?: number }
}

export type OgImage = { url: string; width?: number; height?: number; alt?: string }

export type Metadata = {
  title?: Title
  description?: string
  applicationName?: string
  keywords?: string[]
  referrer?: string
  robots?: Robots | null
  alternates?: { canonical?: string; languages?: Record<string, string> } | null
  openGraph?: {
    type?: string
    siteName?: string
    locale?: string
    url?: string
    title?: Title
    description?: string
    images?: OgImage[]
  } | null
  twitter?: { card?: string; title?: string; description?: string; images?: string[] } | null
  /** Extra `<meta name="robots" content="noindex">` that Next.js adds before everything on a 404. */
  notFound?: boolean
}

const siteUrl = 'https://kmerhosting.com'

function escapeAttr(value: string) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeText(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Next.js prints URLs through `new URL()`, which drops the slash of a bare origin. */
function absolute(url: string) {
  const resolved = new URL(url, siteUrl).toString()
  return resolved === `${siteUrl}/` ? siteUrl : resolved
}

function robotsContent(robots: Robots | { index?: boolean; follow?: boolean; 'max-image-preview'?: string; 'max-snippet'?: number }) {
  const parts: string[] = []
  if (robots.index !== undefined) parts.push(robots.index ? 'index' : 'noindex')
  if (robots.follow !== undefined) parts.push(robots.follow ? 'follow' : 'nofollow')
  const extra = robots as Record<string, unknown>
  if (extra['max-image-preview'] !== undefined) parts.push(`max-image-preview:${extra['max-image-preview']}`)
  if (extra['max-snippet'] !== undefined) parts.push(`max-snippet:${extra['max-snippet']}`)
  return parts.join(', ')
}

/** Page metadata over the root layout's, key by key, like Next.js (a page key replaces the root key). */
export function mergeMetadata(root: Metadata, page: Metadata): Metadata {
  const merged: Metadata = { ...root }
  for (const key of Object.keys(page) as (keyof Metadata)[]) {
    if (key === 'title') continue
    ;(merged as Record<string, unknown>)[key] = page[key]
  }
  const template = root.title && typeof root.title === 'object' && 'template' in root.title ? root.title.template : undefined
  if (page.title === undefined) merged.title = root.title
  else if (typeof page.title === 'string') merged.title = template ? { absolute: template.replace('%s', page.title) } : page.title
  else merged.title = page.title
  return merged
}

function titleText(title: Title | undefined) {
  if (!title) return undefined
  if (typeof title === 'string') return title
  if ('absolute' in title) return title.absolute
  return title.default
}

export type HeadOptions = {
  /** Hash of app/favicon.ico, printed as Next.js does for the file icon. */
  faviconHash: string
  /** Stylesheets, preloads and scripts, printed right after the viewport like Next.js. */
  assets: string
}

export function renderHead(meta: Metadata, options: HeadOptions) {
  const out: string[] = ['<meta charset="utf-8"/>', '<meta name="viewport" content="width=device-width, initial-scale=1"/>']
  if (meta.notFound) out.push('<meta name="robots" content="noindex"/>')
  out.push(options.assets)
  out.push('<meta name="theme-color" content="#1A73E8"/>')
  const title = titleText(meta.title)
  if (title) out.push(`<title>${escapeText(title)}</title>`)
  if (meta.description) out.push(`<meta name="description" content="${escapeAttr(meta.description)}"/>`)
  if (meta.applicationName) out.push(`<meta name="application-name" content="${escapeAttr(meta.applicationName)}"/>`)
  out.push('<link rel="manifest" href="/manifest.webmanifest"/>')
  if (meta.referrer) out.push(`<meta name="referrer" content="${escapeAttr(meta.referrer)}"/>`)
  if (meta.keywords?.length) out.push(`<meta name="keywords" content="${escapeAttr(meta.keywords.join(','))}"/>`)
  if (meta.robots) {
    out.push(`<meta name="robots" content="${robotsContent(meta.robots)}"/>`)
    if (meta.robots.googleBot) out.push(`<meta name="googlebot" content="${robotsContent(meta.robots.googleBot)}"/>`)
  }
  if (meta.alternates) {
    if (meta.alternates.canonical) out.push(`<link rel="canonical" href="${escapeAttr(absolute(meta.alternates.canonical))}"/>`)
    for (const [lang, href] of Object.entries(meta.alternates.languages ?? {})) {
      out.push(`<link rel="alternate" hreflang="${escapeAttr(lang)}" href="${escapeAttr(absolute(href))}"/>`)
    }
  }
  const og = meta.openGraph
  if (og) {
    const ogTitle = titleText(og.title)
    if (ogTitle) out.push(`<meta property="og:title" content="${escapeAttr(ogTitle)}"/>`)
    if (og.description) out.push(`<meta property="og:description" content="${escapeAttr(og.description)}"/>`)
    if (og.url) out.push(`<meta property="og:url" content="${escapeAttr(absolute(og.url))}"/>`)
    if (og.siteName) out.push(`<meta property="og:site_name" content="${escapeAttr(og.siteName)}"/>`)
    if (og.locale) out.push(`<meta property="og:locale" content="${escapeAttr(og.locale)}"/>`)
    for (const image of og.images ?? []) {
      out.push(`<meta property="og:image" content="${escapeAttr(absolute(image.url))}"/>`)
      if (image.width) out.push(`<meta property="og:image:width" content="${image.width}"/>`)
      if (image.height) out.push(`<meta property="og:image:height" content="${image.height}"/>`)
      if (image.alt) out.push(`<meta property="og:image:alt" content="${escapeAttr(image.alt)}"/>`)
    }
    if (og.type) out.push(`<meta property="og:type" content="${escapeAttr(og.type)}"/>`)
  }
  const tw = meta.twitter
  if (tw) {
    if (tw.card) out.push(`<meta name="twitter:card" content="${escapeAttr(tw.card)}"/>`)
    if (tw.title) out.push(`<meta name="twitter:title" content="${escapeAttr(tw.title)}"/>`)
    if (tw.description) out.push(`<meta name="twitter:description" content="${escapeAttr(tw.description)}"/>`)
    for (const image of tw.images ?? []) out.push(`<meta name="twitter:image" content="${escapeAttr(absolute(image))}"/>`)
  }
  out.push('<link rel="shortcut icon" href="/favicon.ico"/>')
  out.push(`<link rel="icon" href="/favicon.ico?favicon.${options.faviconHash}.ico" sizes="48x48" type="image/x-icon"/>`)
  out.push('<link rel="icon" href="/favicon.ico" type="image/x-icon"/>')
  out.push('<link rel="icon" href="/favicon_io/favicon-16x16.png" sizes="16x16" type="image/png"/>')
  out.push('<link rel="icon" href="/favicon_io/favicon-32x32.png" sizes="32x32" type="image/png"/>')
  out.push('<link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180" type="image/png"/>')
  return out.join('')
}
