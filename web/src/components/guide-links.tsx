import { For, Show } from 'solid-js'
import { Column, Grid, Link } from '@/carbon'
import type { KmerLocale } from '@/lib/locales'
import { guidesHeading, serviceGuides } from '@/lib/service-guides'

/** The blog guides that help with a service, as ordinary links. Nothing when the page has none. */
export function GuideLinks(props: { page: string; locale: KmerLocale }) {
  const guides = serviceGuides(props.page, props.locale)
  return (
    <Show when={guides.length}>
      <section class="section guide-links" aria-labelledby="guide-links-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <h2 id="guide-links-title" class="section__title">{guidesHeading(props.locale)}</h2>
            <ul role="list">
              <For each={guides}>{(guide) => <li><Link href={guide.href}>{guide.title}</Link></li>}</For>
            </ul>
          </Column>
        </Grid>
      </section>
    </Show>
  )
}
