import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { IntegrationsClient } from '@/components/integrations-client'
import { integrationsCopy } from '@/lib/integrations-i18n'
import { localizedMetadata, pageSeo } from '@/lib/seo-metadata'

const baseMetadata: Metadata = {
  title: 'Developer integrations',
  description: 'Connect to KmerHosting with MCP, official SDKs, the REST API, or the CLI.',
  alternates: { canonical: 'https://kmerhosting.com/integrations' },
}

export default function IntegrationsPage() {
  const locale = requestLocale()
  return <IntegrationsClient copy={integrationsCopy(locale)} locale={locale} />
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => { const copy = integrationsCopy(locale); return pageSeo(locale, copy.title, copy.intro) })
}
