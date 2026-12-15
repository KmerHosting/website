// 500 page, served by the Rust server when a page cannot be read (app/error.tsx showed the same
// screen in the browser when a page failed).
import { SiteStatusScreen } from '@/components/site-status-screen'
import { httpStatusMessage } from '@/lib/http-status'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'

export function meta(): Metadata {
  return { title: { absolute: `${httpStatusMessage(500)} | KmerHosting` }, robots: { index: false, follow: false }, alternates: null, openGraph: null, twitter: null }
}

export default function ErrorPage() {
  return (
    <main id="main-content" class="page-main">
      <SiteStatusScreen kind="error" locale={requestLocale()} />
    </main>
  )
}
