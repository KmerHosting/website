// /visits.js: the privacy choices and the accepted statistics on the pages of kmerhosting.com that
// this server does not build: the blog (/blog) and the documentation (/docs). It brings its own
// card and dialogs, in the language of the page. Names it sends: docs/tracking-registry.json.
import { installPrivacy } from '@/behaviors/privacy'
import * as ui from '@/lib/consent-ui'
import { blogRoute, docsRoute, LANGUAGES, linkUse } from '@/lib/usage-routes'

const docs = () => /^\/docs(\/|$)/.test(location.pathname)

function locale() {
  const fromPath = location.pathname.split('/')[2]
  if (docs()) return LANGUAGES.includes(fromPath) ? fromPath : 'en'
  const own = document.documentElement.lang
  return LANGUAGES.includes(own) ? own : 'en'
}

// Drafts shown to an editor are neither measured nor covered by a card.
if (!document.documentElement.hasAttribute('data-kh-preview')) {
  const route = () => (docs() ? docsRoute : blogRoute)(location.pathname)
  const start = () => installPrivacy({
    place: 'last',
    ui: () => Promise.resolve(ui),
    usage: {
      surface: docs() ? 'docs' : 'blog',
      locale,
      route,
      article: () => document.querySelector<HTMLElement>('[data-kh-article]')?.dataset.khArticle ?? null,
      interactions: () => route() !== null,
      // The documentation is written in Markdown: its links are named from their address.
      link: (link) => linkUse({ href: link.href, livechat: link.hasAttribute('data-kh-livechat'), download: link.hasAttribute('download') }, location),
    },
  })
  // These pages are drawn by another framework: start once it has taken over the document.
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}
