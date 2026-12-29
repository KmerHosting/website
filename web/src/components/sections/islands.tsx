// Server-side wrappers of the islands used by several pages: each one resolves the copy for the
// page's language and renders the island with it. Only the server imports this file.
import type { KmerLocale } from '@/lib/locales'
import { island } from '@/island'
import { DomainSearch } from '@/components/domain-search'
import { domainSearchCopy } from '@/lib/domain-search-i18n'
import { plainCopy } from '@/lib/plain-copy'
import { CatalogPricingSections } from '@/components/catalog-pricing-sections'
import type { CatalogItem } from '@/lib/catalog'
import { isCatalogUnavailable } from '@/lib/catalog'
import { getCatalogStatus } from '@/lib/catalog-availability'
import { fixedLabels } from '@/lib/fixed-labels'
import { catalogUiCopy } from '@/lib/catalog-ui-i18n'
import { commitmentsCopy } from '@/lib/commitments-i18n'
import { registrationLabel } from '@/lib/cadence'
import { detailCopy, detailLabels } from '@/lib/detail-content'
import type { PlanTable } from '@/lib/plan-table'
import { orderCopy } from '@/lib/order-i18n'
import { ProductWaitlistForm } from '@/components/product-waitlist-form'
import { waitlistCopy } from '@/lib/waitlist-i18n'
import { ManualDownload } from '@/components/manual-download'
import { manualsCopy, type ManualKey } from '@/lib/manuals-i18n'
import { AffiliateApplicationForm } from '@/components/affiliate-application-form'
import { PartnerApplicationForm } from '@/components/partner-application-form'
import { REFERENCE_MARKER } from '@/components/application-form-shared'
import { affiliatesCopy } from '@/lib/affiliates-i18n'
import { partnersCopy } from '@/lib/partners-i18n'

const DomainSearchIsland = island('DomainSearch', DomainSearch)

export function DomainSearchBox(props: { locale: KmerLocale; hero?: boolean }) {
  return <DomainSearchIsland locale={props.locale} copy={plainCopy(domainSearchCopy(props.locale))} hero={props.hero} />
}

/** Home hero: one slim domain search bar. Results open under it, each with its price and a link to checkout. */
export function HeroDomainSearch(props: { locale: KmerLocale }) {
  return (
    <div class="hero-search">
      <DomainSearchBox hero locale={props.locale} />
    </div>
  )
}

const CatalogPricingIsland = island('CatalogPricingSections', CatalogPricingSections)

/** Pricing sections of a service page; nothing for an entry that is unavailable. */
export function CatalogPricing(props: { item: CatalogItem; tables: PlanTable[]; locale: KmerLocale }) {
  if (isCatalogUnavailable(getCatalogStatus(props.item)) || !props.item.pricing) return null
  const copy = catalogUiCopy(props.locale)
  const { text } = detailCopy(props.locale)
  const domain = props.item.slug === 'domain-registration'
  const registration = registrationLabel('registration', props.locale)
  return (
    <CatalogPricingIsland
      slug={props.item.slug}
      pricing={props.item.pricing}
      tables={props.tables}
      locale={props.locale}
      copy={{
        talkSupport: copy.talkSupport, billedFor: copy.billedFor, outOfStock: fixedLabels(props.locale).outOfStock, comingSoon: fixedLabels(props.locale).comingSoon,
        plan: domain ? text(detailLabels.extension) : commitmentsCopy(props.locale).ports.plan,
        price: domain ? registration.charAt(0).toLocaleUpperCase(props.locale) + registration.slice(1) : text(detailLabels.price),
        common: text(detailLabels.common),
      }}
      order={orderCopy(props.locale)}
    />
  )
}

const WaitlistIsland = island('ProductWaitlistForm', ProductWaitlistForm)

export function WaitlistForm(props: { product: string; locale: string }) {
  return <WaitlistIsland product={props.product} locale={props.locale} copy={waitlistCopy(props.locale)} />
}

const ManualDownloadIsland = island('ManualDownload', ManualDownload)

/** "Download (PDF)" button with its language-choice modal. */
export function ManualDownloadButton(props: { manual: ManualKey; locale: string; kind?: 'primary' | 'secondary' | 'tertiary' | 'ghost' }) {
  return <ManualDownloadIsland manual={props.manual} copy={manualsCopy(props.locale)} locale={props.locale} kind={props.kind} />
}

const AffiliateFormIsland = island('AffiliateApplicationForm', AffiliateApplicationForm)

export function AffiliateForm(props: { locale: KmerLocale; privacyHref: string; backHref: string }) {
  const apply = affiliatesCopy(props.locale).apply
  const copy = { ...plainCopy(apply), consentParts: apply.consent(), successSentence: apply.successText(REFERENCE_MARKER) }
  return <AffiliateFormIsland locale={props.locale} privacyHref={props.privacyHref} backHref={props.backHref} copy={copy} />
}

const PartnerFormIsland = island('PartnerApplicationForm', PartnerApplicationForm)

export function PartnerForm(props: { locale: KmerLocale; privacyHref: string; partnersHref: string }) {
  const all = partnersCopy(props.locale)
  const copy = {
    applyAside: all.applyAside, applyTitle: all.applyTitle, backToPartners: all.backToPartners, captcha: all.captcha,
    chooseProduct: all.chooseProduct, chooseService: all.chooseService, eyebrow: all.eyebrow, failed: all.failed, fields: all.fields,
    invalidEmail: all.invalidEmail, invalidPhone: all.invalidPhone, options: all.options, privacy: all.privacy, required: all.required,
    sections: all.sections, sending: all.sending, submit: all.submit, successNext: all.successNext, successTitle: all.successTitle,
    consentParts: all.consent(all.privacy), successSentence: all.successText(REFERENCE_MARKER),
  }
  return <PartnerFormIsland locale={props.locale} privacyHref={props.privacyHref} partnersHref={props.partnersHref} copy={copy} />
}
