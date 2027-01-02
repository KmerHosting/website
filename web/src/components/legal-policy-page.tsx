import { For } from 'solid-js'
import { requestLocale } from '@/request'
import {
  Breadcrumb,
  BreadcrumbItem,
  Column,
  Grid,
  Link,
  StructuredListBody,
  StructuredListCell,
  StructuredListHead,
  StructuredListRow,
  StructuredListWrapper,
} from '@/carbon'
import { fixedLabels } from '@/lib/fixed-labels'
import { COMMON_MESSAGES } from '@/lib/locales'
import { legalUiCopy } from '@/lib/public-pages-i18n'
import legalFrench from '@/lib/i18n/legal-fr.json'
import { legalByLocale } from '@/lib/i18n/legal'

export type PolicySection = {
  id: string
  title: string
  paragraphs?: string[]
  bullets?: string[]
  /** Paragraphs shown after the list. */
  after?: string[]
  /** A table: the column titles, then one list of cells per row. */
  table?: { head: string[]; rows: string[][] }
  /** Text of the link that ends the section; its address is in `links`. */
  link?: string
}

type LegalPolicyPageProps = {
  eyebrow: string
  title: string
  description: string
  effectiveDate: string
  /** "Last updated: …" in the language of the page. */
  updated?: string
  sections: PolicySection[]
  contactEmail?: string
  /** False on a page that already says where to write. */
  contact?: boolean
  /** Address of the link of a section, by section id. A path gets the language prefix. */
  links?: Record<string, string>
  /** Key of the French version in lib/i18n/legal-fr.json. */
  policy?: keyof typeof legalFrench
}

function localDate(value: string, locale: string) {
  const date = new Date(`${value} 00:00:00 UTC`)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date)
}

const policyTable = (locale: string) => (locale === 'fr' ? (legalFrench as Record<string, unknown>) : legalByLocale[locale])

/** Title and description of a policy page in the language of the page. */
export function policySeo(policy: keyof typeof legalFrench) {
  return (locale: string) => {
    const translated = policyTable(locale)?.[policy] as { title: string; description: string } | undefined
    return translated && { title: translated.title, description: translated.description }
  }
}

export function LegalPolicyPage(props: LegalPolicyPageProps) {
  const contactEmail = props.contactEmail ?? 'hello@kmerhosting.com'
  const policy = props.policy
  const locale = requestLocale()
  const copy = legalUiCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`
  // English is the source. Every other language has a translation and a note that English prevails.
  type Translated = { title: string; description: string; sections: PolicySection[] }
  const table = policyTable(locale)
  const french = policy && table?.[policy] ? (table[policy] as Translated) : null
  const title = french?.title ?? props.title
  const description = french?.description ?? props.description
  const sections = french?.sections ?? props.sections
  const href = (section: string) => {
    const address = props.links?.[section]
    return address?.startsWith('/') ? `${prefix}${address}` : address
  }
  const effectiveDate = locale === 'en' ? props.effectiveDate : localDate(props.effectiveDate, locale)
  const englishNote = locale === 'en' ? undefined : ((table?._note as string | undefined) ?? (locale === 'fr' ? (legalFrench as Record<string, unknown>)._note as string | undefined : undefined))
  return (
    <main id="main-content" class="page-main legal-policy-page">
      <section data-kh-zone="policy.hero" class="catalog-detail__hero" aria-labelledby="policy-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <Breadcrumb noTrailingSlash aria-label={fixedLabels(locale).breadcrumb} class="catalog-detail__breadcrumb page-breadcrumb">
              <BreadcrumbItem href={`${prefix}/`}>{COMMON_MESSAGES[locale].home}</BreadcrumbItem>
              <BreadcrumbItem href={`${prefix}/legal`}>{copy.legal}</BreadcrumbItem>
              <BreadcrumbItem isCurrentPage>{title}</BreadcrumbItem>
            </Breadcrumb>
          </Column>
          <Column sm={4} md={6} lg={10}>
            <h1 id="policy-title" class="catalog-detail__title">{title}</h1>
            <p class="catalog-detail__subtitle">{description}</p>
            <p class="legal-policy-page__date">{copy.effective}: {effectiveDate}</p>
            {props.updated ? <p class="legal-policy-page__date">{props.updated}</p> : null}
            {englishNote ? <p class="legal-policy-page__note" lang={locale}>{englishNote}</p> : null}
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="policy-sections" class="section legal-policy-page__body" aria-labelledby="policy-sections-title">
        <Grid>
          <Column sm={4} md={8} lg={9}>
            <div class="legal-policy-page__back"><Link href={`${prefix}/legal`}>{copy.allPolicies}</Link></div>
            <h2 id="policy-sections-title" class="sr-only">{copy.sections}</h2>
            <div class="legal-policy-page__sections">
              <For each={sections}>{(section) => (
                <section id={section.id} class="legal-policy-page__section" aria-labelledby={`${section.id}-title`}>
                  <h2 id={`${section.id}-title`}>{section.title}</h2>
                  <For each={section.paragraphs}>{(paragraph) => <p>{paragraph}</p>}</For>
                  {section.bullets ? <ul><For each={section.bullets}>{(bullet) => <li>{bullet}</li>}</For></ul> : null}
                  <For each={section.after}>{(paragraph) => <p>{paragraph}</p>}</For>
                  {section.table ? (
                    <div class="legal-policy-page__table" role="region" aria-labelledby={`${section.id}-title`} tabIndex={0}>
                      <StructuredListWrapper aria-label={section.title}>
                        <StructuredListHead><StructuredListRow head><For each={section.table.head}>{(cell) => <StructuredListCell head>{cell}</StructuredListCell>}</For></StructuredListRow></StructuredListHead>
                        <StructuredListBody><For each={section.table.rows}>{(row) => <StructuredListRow><For each={row}>{(cell) => <StructuredListCell>{cell}</StructuredListCell>}</For></StructuredListRow>}</For></StructuredListBody>
                      </StructuredListWrapper>
                    </div>
                  ) : null}
                  {section.link && href(section.id) ? <p><Link href={href(section.id)}>{section.link}</Link></p> : null}
                </section>
              )}</For>
            </div>
            {props.contact === false ? null : <p class="legal-policy-page__contact">{copy.contact} <Link href={`mailto:${contactEmail}`}>{contactEmail}</Link>.</p>}
          </Column>
        </Grid>
      </section>
    </main>
  )
}
