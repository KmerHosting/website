import { For } from 'solid-js'
import { requestLocale } from '@/request'
import { applyOverlay } from '@/lib/i18n-overlay'
import { pageOverlay } from '@/lib/page-overlay'
import type { Metadata } from '@/seo/metadata'
import { publicPagesCopy } from '@/lib/public-pages-i18n'
import changelogSource from '../../../CHANGELOG.md?raw'
import { Accordion, AccordionItem, Column, Grid } from '@/carbon'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'
import { fixedLabels } from '@/lib/fixed-labels'
import { siteShellCopy } from '@/lib/site-i18n'
import { InfoSection } from '@/components/info-section'
import { PRODUCT_UPDATES } from '@/lib/trust-pages-i18n'

const baseMetadata: Metadata = {
  title: 'Changelog',
  description: 'Follow KmerHosting website releases, new features, fixes and performance improvements.',
  alternates: { canonical: 'https://kmerhosting.com/changelog' },
  robots: { index: true, follow: true },
}


type ChangelogSection = {
  title: string
  items: string[]
}

type ChangelogRelease = {
  version: string
  date: string
  sections: ChangelogSection[]
}

function cleanItem(value: string) {
  return value
    .replace(/\s*\(\[[0-9a-f]+\]\(https:\/\/github\.com\/[^)]+\)\)\s*$/i, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim()
}

function parseChangelog(source: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = []
  let release: ChangelogRelease | null = null
  let section: ChangelogSection | null = null

  for (const line of source.split('\n')) {
    const releaseMatch = line.match(/^## \[([^\]]+)\]\([^)]+\) \((\d{4}-\d{2}-\d{2})\)$/)
    if (releaseMatch) {
      release = { version: releaseMatch[1], date: releaseMatch[2], sections: [] }
      releases.push(release)
      section = null
      continue
    }

    const sectionMatch = line.match(/^### (.+)$/)
    if (sectionMatch && release) {
      section = { title: sectionMatch[1], items: [] }
      release.sections.push(section)
      continue
    }

    const itemMatch = line.match(/^\* (.+)$/)
    if (itemMatch && section) {
      section.items.push(cleanItem(itemMatch[1]))
    }
  }

  return releases.filter((item) => item.sections.some((entry) => entry.items.length > 0))
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`))
}

// The Next.js site read CHANGELOG.md at request time; here the repository's CHANGELOG.md is bundled at build time.
function getReleases() {
  return parseChangelog(changelogSource).slice(0, 20)
}

export default function ChangelogPage() {
  const releases = getReleases()
  const locale = requestLocale()
  // Overlay keys: "title", "items[0].title", "items[0].text" (same order as PRODUCT_UPDATES).
  const updates = applyOverlay(
    { title: 'Product updates', items: PRODUCT_UPDATES.map((update) => ({ title: update.title.en, text: update.text.en })) },
    pageOverlay('changelog', locale),
  )
  const copy = publicPagesCopy(locale)

  return (
    <main id="main-content" class="page-main">
      <section data-kh-zone="changelog.hero" class="catalog-detail__hero" aria-labelledby="changelog-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="changelog-title" class="catalog-detail__title">{copy.changelogTitle}</h1>
            <p class="catalog-detail__subtitle">{copy.changelogIntro}</p>
          </Column>
        </Grid>
      </section>

      <InfoSection
        id="changelog-product-updates"
        title={locale === 'fr' ? 'Nouveautés produit' : updates.title}
        rows={PRODUCT_UPDATES.map((update, index): [string, string] => {
          if (locale === 'fr') return [`${formatDate(update.date, locale)} - ${update.title.fr}`, update.text.fr]
          return [`${formatDate(update.date, locale)} - ${updates.items[index].title}`, updates.items[index].text]
        })}
      />

      <section data-kh-zone="changelog-releases" class="section products-section" aria-labelledby="changelog-releases-title">
        <Grid>
          <Column sm={4} md={4} lg={5}>
            <h2 id="changelog-releases-title" class="section__title">{copy.latestUpdates}</h2>
          </Column>
          <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
            <Accordion align="start">
              <For each={releases}>{(release, index) => (
                <AccordionItem
                  open={index() === 0}
                  title={`v${release.version} — ${formatDate(release.date, locale)}`}
                >
                  <For each={release.sections}>{(entry) => (
                    <div>
                      <h3>{entry.title === 'Features' ? fixedLabels(locale).features : entry.title === 'Bug Fixes' ? fixedLabels(locale).bugFixes : entry.title}</h3>
                      <ul>
                        <For each={entry.items}>{(item) => <li>{item}</li>}</For>
                      </ul>
                    </div>
                  )}</For>
                </AccordionItem>
              )}</For>
            </Accordion>
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = publicPagesCopy(locale); return pageSeo(locale, siteShellCopy(locale).changelog, copy.changelogIntro) })
}
