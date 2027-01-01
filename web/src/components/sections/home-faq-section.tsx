import { For } from 'solid-js'
import { Accordion, AccordionItem, Column, Grid } from '@/carbon'
import type { HomeExtraCopy } from '@/lib/home-extra-i18n'

export function HomeFaqSection(props: { copy: HomeExtraCopy }) {
  return (
    <section data-kh-zone="faq" id="faq" class="section faq-section" aria-labelledby="faq-title" data-kh-own="true">
      <Grid>
        <Column sm={4} md={4} lg={5}>
          <h2 id="faq-title" class="section__title">{props.copy.commonQuestions}</h2>
          <p class="section__subtitle" data-reveal="true">{props.copy.faqIntro}</p>
        </Column>
        <Column sm={4} md={4} lg={{ span: 10, offset: 1 }}>
          <Accordion class="faq-accordion" size="lg">
            <For each={props.copy.faq}>
              {(item) => (
                <AccordionItem title={item.question}>
                  <p>{item.answer}</p>
                </AccordionItem>
              )}
            </For>
          </Accordion>
        </Column>
      </Grid>
    </section>
  )
}
