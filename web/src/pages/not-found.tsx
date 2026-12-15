// 404 page (app/not-found.tsx). A missing page has no canonical address or language versions,
// and the root layout's home-page description and social tags must not describe it.
import { SiteStatusScreen } from '@/components/site-status-screen'
import { httpStatusMessage } from '@/lib/http-status'
import { statusCopy } from '@/lib/status-copy'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'

export function meta(): Metadata {
  const copy = statusCopy(requestLocale())
  return {
    title: { absolute: `${httpStatusMessage(404)} | KmerHosting` },
    description: copy.notFoundBody,
    robots: { index: false, follow: false },
    alternates: null,
    openGraph: null,
    twitter: null,
    notFound: true,
  }
}

export default function NotFound() {
  return (
    <main id="main-content" class="page-main">
      <SiteStatusScreen kind="notFound" locale={requestLocale()} />
    </main>
  )
}
