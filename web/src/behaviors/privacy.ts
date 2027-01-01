// Starts the privacy choices of a page: the card when nothing was chosen, the "Manage cookies"
// links ([data-kh-consent-open]), the question before the live chat, and the statistics that were
// accepted. Shared by the website (client.tsx) and /visits.js.
import { installBrevo, openBrevoChat } from '@/behaviors/brevo'
import { consent, installConsent, onConsentChange } from '@/lib/consent'
import { installUsage, type UsageOptions } from '@/lib/usage-events'

type Ui = typeof import('@/lib/consent-ui')

/** Google Analytics was removed from the site: delete the cookies it left. */
function removeOldAnalytics() {
  for (const part of document.cookie.split('; ')) {
    const name = part.split('=')[0]
    if (!/^_ga(_[A-Z0-9]+)?$/.test(name)) continue
    for (const domain of ['', '; Domain=.kmerhosting.com']) document.cookie = `${name}=; Path=/; Max-Age=0${domain}`
  }
}

export function installPrivacy(options: {
  usage: UsageOptions
  place: 'first' | 'last'
  /** The card and the dialogs: loaded only when one of them is shown. */
  ui: () => Promise<Ui>
}) {
  let ready: Promise<Ui> | undefined
  const ui = () => (ready ??= options.ui().then((module) => {
    module.setupConsentUi({ locale: options.usage.locale, place: options.place, openChat: openBrevoChat })
    return module
  }))
  removeOldAnalytics()
  installBrevo(() => void ui().then((module) => module.askForChat()))
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('[data-kh-consent-open]') : null
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    void ui().then((module) => module.openPreferences())
  })
  installUsage(options.usage)
  onConsentChange((next) => {
    if (next.known && !next.decided) void ui().then((module) => module.showCard())
    // Chosen in another tab.
    else if (ready && next.decided) void ready.then((module) => module.hideCard())
  })
  void installConsent(options.usage.apiOrigin)
  return consent
}
