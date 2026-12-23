// 404, 500 and maintenance (503) screens (components/site-status-screen.tsx of the Next.js site).
// The maintenance screen is a template: the Rust server fills in the reason and the expected
// end that the administrator set (slots below), and the browser prints the end in the visitor's
// time zone (behaviors/status.ts).
import { Home, Launch, Renew } from '@/carbon/icons'
import { StatusMeta, StatusScreen } from '@/components/status-screen'
import { StatusSupport } from '@/components/status-support'
import { StatusTools } from '@/components/status-tools'
import { island } from '@/island'
import { httpStatusPhrase } from '@/lib/http-status'
import { STATUS_PAGE_URL, statusSupportCopy } from '@/lib/status-support'
import { statusCopy } from '@/lib/status-copy'

const StatusSupportIsland = island('StatusSupport', StatusSupport)
const StatusToolsIsland = island('StatusTools', StatusTools)

function localizedHref(href: string, locale: string) {
  return locale === 'en' ? href : `/${locale}${href === '/' ? '/' : href}`
}

export function SiteStatusScreen(props: { kind: 'notFound' | 'error' | 'maintenance'; locale: string }) {
  const copy = statusCopy(props.locale)
  const home = { label: copy.home, href: localizedHref('/', props.locale), icon: Home }
  const support = () => <StatusSupportIsland label={copy.support} locale={props.locale} />

  if (props.kind === 'notFound') {
    return <StatusScreen code="404" title={httpStatusPhrase(404)} text={copy.notFoundBody} actions={[home]} support={support()} />
  }
  if (props.kind === 'maintenance') {
    return (
      <StatusScreen
        fullPage
        loading
        tools={<StatusToolsIsland home={home.href} homeLabel={copy.home} locale={props.locale} />}
        statusLink={<a class="kh-status__status-link" href={STATUS_PAGE_URL} target="_blank" rel="noopener noreferrer">{statusSupportCopy(props.locale).status}<Launch size={16} aria-hidden="true" /></a>}
        support={support()}
        logo={<img src="/brand/logo-blue-transparent.png" alt="KmerHosting" width={40} height={40} />}
        code="503"
        title={httpStatusPhrase(503)}
        text={<kh-slot data-slot="maintenance-reason">{copy.maintenanceBody}</kh-slot>}
        meta={<StatusMeta expectedEndTemplate={copy.maintenanceBack}><kh-slot data-slot="maintenance-end">{copy.maintenanceSoon}</kh-slot></StatusMeta>}
        actions={[{ label: copy.reload, action: 'reload', icon: Renew }]}
      />
    )
  }
  return (
    <StatusScreen
      code="500"
      title={httpStatusPhrase(500)}
      text={copy.errorBody}
      actions={[{ label: copy.retry, action: 'reload', icon: Renew }, { ...home, kind: 'tertiary' }]}
    />
  )
}
