import type { Metadata } from '@/seo/metadata'
import { Column, Grid } from '@/carbon'
import { InvoiceVerification } from '@/components/invoice-verification'
import { island } from '@/island'
import { localizedMetadata, requestLocale } from '@/lib/seo-metadata'
import { verifyInvoiceCopy } from '@/lib/verify-invoice-i18n'

const baseMetadata: Metadata = {
  title: 'Verify an invoice',
  description: 'Check that a KmerHosting invoice, receipt or credit note is authentic.',
  // Reached from the QR code on a document; never listed in search results.
  robots: { index: false, follow: false },
  // Links followed from this page must not pass the document id on as the referrer.
  referrer: 'origin',
}

const InvoiceVerificationIsland = island('InvoiceVerification', InvoiceVerification)

// The address /verify-invoice?id=<uuid> is printed in QR codes on documents: do not change it.
// The page is the same for every id; the island reads the id from the address in the browser.
export default function VerifyInvoicePage() {
  const locale = requestLocale()
  const copy = verifyInvoiceCopy(locale)
  const prefix = locale === 'en' ? '' : `/${locale}`

  return (
    <main id="main-content" class="page-main verify-invoice">
      <section data-kh-zone="verify-invoice.hero" class="page-hero catalog-detail__hero" aria-labelledby="verify-invoice-title">
        <Grid>
          <Column sm={4} md={8} lg={11}>
            <p class="eyebrow">{copy.eyebrow}</p>
            <h1 id="verify-invoice-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.intro}</p>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="verify-invoice.form" class="section verify-invoice__section">
        <Grid>
          <Column sm={4} md={8} lg={10}>
            <InvoiceVerificationIsland locale={locale} supportHref={`${prefix}/support`} copy={copy} />
          </Column>
        </Grid>
      </section>
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => {
    const copy = verifyInvoiceCopy(locale)
    return { title: copy.metaTitle, description: copy.metaDescription }
  })
}
