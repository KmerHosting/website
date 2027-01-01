// The privacy choices and the accepted statistics on the pages of this website.
import { installPrivacy } from '@/behaviors/privacy'
import { linkUse, websiteRoute } from '@/lib/usage-routes'

export function installWebsitePrivacy() {
  installPrivacy({
    place: 'first',
    ui: () => import('@/lib/consent-ui'),
    usage: {
      surface: 'website',
      locale: () => document.documentElement.lang || 'en',
      // Error and maintenance screens are not pages of the site.
      route: () => (document.querySelector('.kh-status--page') ? null : websiteRoute(location.pathname)),
      interactions: () => websiteRoute(location.pathname) !== null,
      link: (link) => linkUse({ href: link.href, hreflang: link.hreflang, livechat: link.hasAttribute('data-kh-livechat'), download: link.hasAttribute('download') }, location),
    },
  })
}
