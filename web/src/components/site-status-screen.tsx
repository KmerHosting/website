// 404, 500 and maintenance (503) screens (components/site-status-screen.tsx of the Next.js site).
// The maintenance screen is a template: the Rust server fills in the reason and the expected
// end that the administrator set (slots below), and the browser prints the end in the visitor's
// time zone (behaviors/status.ts).
import { Headset, Home, Renew } from '@/carbon/icons'
import { StatusMeta, StatusScreen } from '@/components/status-screen'
import { httpStatusMessage } from '@/lib/http-status'
import { statusCopy } from '@/lib/status-copy'

function localizedHref(href: string, locale: string) {
  return locale === 'en' ? href : `/${locale}${href === '/' ? '/' : href}`
}

export function SiteStatusScreen(props: { kind: 'notFound' | 'error' | 'maintenance'; locale: string }) {
  const copy = statusCopy(props.locale)
  const home = { label: copy.home, href: localizedHref('/', props.locale), icon: Home }
  const support = { label: copy.support, href: 'mailto:support@kmerhosting.com', kind: 'tertiary' as const, icon: Headset }

  if (props.kind === 'notFound') {
    return <StatusScreen code="404" title={httpStatusMessage(404)} text={copy.notFoundBody} actions={[home, support]} />
  }
  if (props.kind === 'maintenance') {
    return (
      <StatusScreen
        fullPage
        logo={<img src="/brand/logo-blue-transparent.png" alt="KmerHosting" width={40} height={40} />}
        code="503"
        title={httpStatusMessage(503)}
        text={<kh-slot data-slot="maintenance-reason">{copy.maintenanceBody}</kh-slot>}
        meta={<StatusMeta expectedEndTemplate={copy.maintenanceBack}><kh-slot data-slot="maintenance-end">{copy.maintenanceSoon}</kh-slot></StatusMeta>}
        actions={[
          { label: copy.reload, action: 'reload', icon: Renew },
          { label: copy.support, href: 'mailto:support@kmerhosting.com', kind: 'tertiary', icon: Headset },
        ]}
      />
    )
  }
  return (
    <StatusScreen
      code="500"
      title={httpStatusMessage(500)}
      text={copy.errorBody}
      actions={[{ label: copy.retry, action: 'reload', icon: Renew }, { ...home, kind: 'tertiary' }]}
    />
  )
}
