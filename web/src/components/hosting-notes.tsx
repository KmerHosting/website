import { Show } from 'solid-js'
import { Link } from '@/carbon'
import { localizedHref } from '@/components/localized-href'
import { hostingNotes } from '@/lib/hosting-notes-i18n'
import type { KmerLocale } from '@/lib/locales'
import { findServiceLanding } from '@/lib/service-landing'
import { serviceLandingName } from '@/lib/service-landing-i18n'

const sharedPlans = /^(shared-hosting-|php-|wordpress-|nodejs-|python-|laravel-)/

/** Plain facts under the description of a shared hosting page. Plan cards stay as they are. */
export function HostingNotes(props: { slug: string; locale: KmerLocale }) {
  const notes = hostingNotes(props.locale)
  return (
    <Show when={sharedPlans.test(props.slug)}>
      {props.slug === 'shared-hosting-directadmin'
        ? <p class="hosting-note">{notes.programs} <Link href={localizedHref('/vps-hosting', props.locale)}>{serviceLandingName(props.locale, findServiceLanding('vps-hosting')!)}</Link></p>
        : null}
      <p class="hosting-note">{notes.backups}</p>
    </Show>
  )
}
