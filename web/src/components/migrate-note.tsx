import { Column, Grid, Link } from '@/carbon'
import { localizedHref } from '@/components/localized-href'
import type { KmerLocale } from '@/lib/locales'
import { migrateCopy } from '@/lib/migrate-i18n'

/** One line that leads from a hosting page to the migration page. */
export function MigrateNote(props: { locale: KmerLocale }) {
  const copy = migrateCopy(props.locale)
  return <p class="migrate-note">{copy.linkText} <Link href={localizedHref('/migrate', props.locale)}>{copy.title}</Link></p>
}

/** The same line as a section of its own; on the Free VPS page, the way to Shared Hosting. */
export function MigrateNoteSection(props: { locale: KmerLocale; freeVps?: boolean; sharedHosting?: string }) {
  return (
    <section data-kh-zone="migrate-note" class="migrate-note-section">
      <Grid>
        <Column sm={4} md={8} lg={12}>
          {props.freeVps
            ? <p class="migrate-note">{migrateCopy(props.locale).freeVps} <Link href={localizedHref('/shared-hosting', props.locale)}>{props.sharedHosting ?? 'Shared Hosting'}</Link></p>
            : <MigrateNote locale={props.locale} />}
        </Column>
      </Grid>
    </section>
  )
}
