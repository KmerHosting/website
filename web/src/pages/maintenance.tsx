// Maintenance screen (app/maintenance/page.tsx), served by the Rust server with HTTP 503 while an
// administrator has switched the website to maintenance. The server fills in the reason and the
// expected end; outside a maintenance /maintenance redirects to the home page.
import { SiteStatusScreen } from '@/components/site-status-screen'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'

export function meta(): Metadata {
  return { title: 'Maintenance', robots: { index: false, follow: false }, alternates: null, openGraph: null, twitter: null }
}

export default function MaintenancePage() {
  return (
    <main id="main-content" class="page-main">
      <SiteStatusScreen kind="maintenance" locale={requestLocale()} />
    </main>
  )
}
