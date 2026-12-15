// Home page (app/page.tsx). Its title, description and social tags come from the root metadata.
import { CloudLanding } from '@/components/sections/cloud-landing'
import { PaymentMethodsStrip } from '@/components/payment-methods-strip'
import { TrustStandardsStrip } from '@/components/trust-standards-strip'
import { homeCopy } from '@/lib/home-i18n'
import { homeExtraCopy } from '@/lib/home-extra-i18n'
import { requestLocale } from '@/request'

export default function Home() {
  const locale = requestLocale()
  const copy = homeCopy(locale)
  return (
    <main id="main-content" class="page-main">
      <CloudLanding locale={locale} copy={copy} extraCopy={homeExtraCopy(locale)} />
      <PaymentMethodsStrip copy={copy} locale={locale} />
      <TrustStandardsStrip copy={copy} locale={locale} />
    </main>
  )
}
