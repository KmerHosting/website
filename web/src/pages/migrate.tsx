import { For } from 'solid-js'
import { requestLocale } from '@/request'
import type { Metadata } from '@/seo/metadata'
import { Accordion, AccordionItem, Button, Column, Grid } from '@/carbon'
import { island } from '@/island'
import { MigrateForm } from '@/components/migrate-form'
import { GuideLinks } from '@/components/guide-links'
import { localizedHref } from '@/components/localized-href'
import { abuseCopy } from '@/lib/abuse-i18n'
import { migrateCopy } from '@/lib/migrate-i18n'
import { localizedMetadata } from '@/lib/seo-metadata'
import { siteShellCopy } from '@/lib/site-i18n'
import { STATUS_SUPPORT_EMAIL } from '@/lib/status-support'

const english = migrateCopy('en')
const baseMetadata: Metadata = {
  title: english.title,
  description: english.lead,
  alternates: { canonical: 'https://kmerhosting.com/migrate' },
}

const MigrateFormIsland = island('MigrateForm', MigrateForm)

export default function MigratePage() {
  const locale = requestLocale()
  const copy = migrateCopy(locale)
  const words = abuseCopy(locale)
  const steps = [copy.step1, copy.step2, copy.step3, copy.step4, copy.step5, copy.step6]
  const questions = [[copy.q1, copy.a1], [copy.q2, copy.a2], [copy.q3, copy.a3]]
  return (
    <main id="main-content" class="page-main abuse-page migrate-page">
      <section data-kh-zone="migrate.hero" class="page-hero catalog-detail__hero" aria-labelledby="migrate-title">
        <Grid>
          <Column sm={4} md={8} lg={12}>
            <h1 id="migrate-title" class="catalog-detail__title">{copy.title}</h1>
            <p class="catalog-detail__subtitle">{copy.lead}</p>
            <Button href="#migrate-form" data-kh-track="migrate.check" class="migrate-page__start">{copy.check}</Button>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="migrate" class="section abuse-page__body" aria-labelledby="migrate-form-title">
        <Grid>
          <Column sm={4} md={8} lg={10}>
            <div id="migrate-form" class="migrate-page__form">
              <MigrateFormIsland
                locale={locale}
                copy={copy}
                words={{ whoTitle: words.whoTitle, email: words.email, name: words.name, optional: words.optional, sending: words.sending, reference: words.reference, copyReference: words.copyReference, copied: words.copied, errorEmail: words.errorEmail, limited: words.limited }}
                check={copy.check}
                privacy={siteShellCopy(locale).privacy}
                privacyHref={localizedHref('/privacy', locale)}
                supportEmail={STATUS_SUPPORT_EMAIL}
              />
            </div>
          </Column>
          <Column sm={4} md={8} lg={6}>
            <aside class="abuse-help" aria-labelledby="migrate-steps-title">
              <h2 id="migrate-steps-title">{copy.stepsTitle}</h2>
              <ol class="migrate-page__steps"><For each={steps}>{(step) => <li>{step}</li>}</For></ol>
              <h2>{copy.freeTitle}</h2>
              <p>{copy.free1}</p>
              <p>{copy.free2}</p>
              <p>{copy.parts}</p>
            </aside>
          </Column>
        </Grid>
      </section>
      <section data-kh-zone="migrate.faq" class="section abuse-page__body" aria-labelledby="migrate-faq-title">
        <Grid>
          <Column sm={4} md={8} lg={10}>
            <h2 id="migrate-faq-title">{copy.faqTitle}</h2>
            <Accordion size="lg">
              <For each={questions}>{([question, answer], index) => (
                <AccordionItem title={question} data-kh-track={`migrate.faq_${index() + 1}`}><p>{answer}</p></AccordionItem>
              )}</For>
            </Accordion>
          </Column>
        </Grid>
      </section>
      <GuideLinks page="/migrate" locale={locale} />
    </main>
  )
}

export function meta(): Metadata {
  return localizedMetadata(baseMetadata, (locale) => {
    const copy = migrateCopy(locale)
    return { title: copy.title, description: copy.lead }
  })
}
