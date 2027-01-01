import { For, type JSX } from 'solid-js'
import type { KmerLocale } from '@/lib/locales'
import { Column, Grid } from '@/carbon'
import { homeCopy, type HomeCopy } from '@/lib/home-i18n'

function isExternalHref(href: string) {
  return /^https?:\/\//.test(href)
}

function localizedHref(href: string, locale: KmerLocale) {
  if (!href.startsWith('/') || href.startsWith('//') || locale === 'en') return href
  return `/${locale}${href}`
}

// Marks of the providers behind each control. They name who holds the certification or
// accreditation; KmerHosting does not present them as its own.
// The twelve stars, on a circle of radius 7.2: 12 + 7.2 * sin(i * PI / 6), 12 - 7.2 * cos(i * PI / 6),
// written out as V8 computes them, so the prerender (Bun) prints the Next.js site's digits.
const stars = [
  [12, 4.8],
  [15.6, 5.764617092752041],
  [18.23538290724796, 8.399999999999999],
  [19.2, 12],
  [18.23538290724796, 15.599999999999998],
  [15.6, 18.23538290724796],
  [12, 19.2],
  [8.400000000000002, 18.23538290724796],
  [5.764617092752043, 15.600000000000003],
  [4.8, 12.000000000000002],
  [5.764617092752042, 8.399999999999999],
  [8.399999999999997, 5.764617092752044],
].map(([x, y]) => ({ x, y }))

function EuropeMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#003399" />
      <For each={stars}>{(star) => <circle cx={star.x} cy={star.y} r="1.15" fill="#ffcc00" />}</For>
    </svg>
  )
}

function SupabaseMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#3ecf8e" d="M11.9 1.036c-.015-.986-1.26-1.41-1.874-.637L.764 12.05C-.33 13.427.65 15.455 2.409 15.455h9.579l.113 7.51c.014.985 1.259 1.408 1.873.636l9.262-11.653c1.093-1.375.113-3.403-1.645-3.403h-9.642z" />
    </svg>
  )
}

function IcannMark() {
  return <img class="trust-standards__logo trust-standards__logo--icann" src="/platform-logos/icann.png" alt="" width={24} height={24} />
}

type TrustItem = { key: string; label: string; detail: string; description: string; href: string; mark: () => JSX.Element }

export function TrustStandardsStrip(props: { copy?: HomeCopy; locale?: KmerLocale }) {
  const copy = props.copy ?? homeCopy('en')
  const locale = props.locale ?? 'en'
  const trustItems: TrustItem[] = [
    { key: 'gdpr', label: 'GDPR', detail: 'Europe', description: copy.privacyDescription, href: localizedHref('/privacy', locale), mark: EuropeMark },
    { key: 'soc2', label: 'SOC 2 Type II', detail: 'Supabase', description: copy.supabaseDescription, href: 'https://supabase.com/docs/guides/security/soc-2-compliance', mark: SupabaseMark },
    { key: 'icann', label: 'ICANN', detail: 'Atak Domain', description: copy.icannDescription, href: 'https://www.icann.org/en/contracted-parties/accredited-registrars/list-of-accredited-registrars', mark: IcannMark },
  ]

  return (
    <section data-kh-zone="trust-standards" class="trust-standards" aria-labelledby="trust-standards-title">
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id="trust-standards-title" class="trust-standards__title">{copy.providerTitle}</h2>
          <ul class="trust-standards__grid">
            <For each={trustItems}>
              {(item) => {
                const external = isExternalHref(item.href)
                const Mark = item.mark
                return (
                  <li>
                    <a
                      class="trust-standards__item"
                      href={item.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer' : undefined}
                      title={item.description}
                    >
                      <span class="trust-standards__mark"><Mark /></span>
                      <span class="trust-standards__copy">
                        <strong>{item.label}</strong>
                        <span class="trust-standards__meta">{item.detail}</span>
                      </span>
                    </a>
                  </li>
                )
              }}
            </For>
          </ul>
        </Column>
      </Grid>
    </section>
  )
}
