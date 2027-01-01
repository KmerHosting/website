import { createMemo, createSignal, For, Show } from 'solid-js'
import { Accordion, AccordionItem, Button, Column, Grid, Link, Search, Tile, uid } from '@/carbon'
import { Chat } from '@/carbon/icons'

export type FaqGroup = {
  id: string
  title: string
  description: string
  items: readonly (readonly [string, string])[]
}

export type FaqExplorerLabels = {
  title: string
  subtitle: string
  searchLabel: string
  searchPlaceholder: string
  categories: string
  noResults: string
  clearSearch: string
  stillTitle: string
  stillText: string
  contactSupport: string
  links: readonly { label: string; href: string }[]
  supportHref: string
}

function resultsLabel(count: number, labels: FaqExplorerLabels) {
  return `${count} ${labels.title}`
}

// Header with search, a category list that follows the reader, the questions grouped by topic,
// and a closing "still need help" card. Rendered as an island: the search filters in the browser.
export function FaqExplorer(props: { groups: FaqGroup[]; labels: FaqExplorerLabels }) {
  const searchId = uid('search-input')
  const [query, setQuery] = createSignal('')
  const needle = () => query().trim().toLowerCase()

  const visible = createMemo(() => {
    const current = needle()
    if (!current) return props.groups
    return props.groups
      .map((group) => ({
        ...group,
        items: group.items.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(current)),
      }))
      .filter((group) => group.items.length > 0)
  })

  const total = () => visible().reduce((count, group) => count + group.items.length, 0)

  return (
    <>
      <section data-kh-zone="faq-page.hero" class="page-hero catalog-detail__hero faq-hero" aria-labelledby="faq-page-title">
        <Grid>
          <Column sm={4} md={6} lg={10}>
            <h1 id="faq-page-title" class="catalog-detail__title">{props.labels.title}</h1>
            <p class="catalog-detail__subtitle">{props.labels.subtitle}</p>
            <div class="faq-search">
              <Search
                id={searchId}
                size="lg"
                labelText={props.labels.searchLabel}
                placeholder={props.labels.searchPlaceholder}
                closeButtonLabelText={props.labels.clearSearch}
                value={query()}
                onInput={setQuery}
              />
            </div>
          </Column>
        </Grid>
      </section>

      <section data-kh-zone="faq-page.list" class="section faq-page" aria-label={props.labels.title}>
        <Grid>
          <Column sm={4} md={8} lg={4}>
            <nav class="faq-page__nav" aria-label={props.labels.categories}>
              <ul>
                <For each={visible()}>
                  {(group) => (
                    <li>
                      <Link href={`#${group.id}`}>
                        <span>{group.title}</span>
                        <small>{group.items.length}</small>
                      </Link>
                    </li>
                  )}
                </For>
              </ul>
            </nav>
          </Column>
          <Column sm={4} md={8} lg={{ span: 11, offset: 6 }}>
            <p class="sr-only" role="status" aria-live="polite">{resultsLabel(total(), props.labels)}</p>
            <Show
              when={visible().length > 0}
              fallback={
                <Tile class="faq-page__empty">
                  <p>{props.labels.noResults}</p>
                  <Button kind="tertiary" size="sm" data-kh-track="search.clear" onClick={() => setQuery('')}>{props.labels.clearSearch}</Button>
                </Tile>
              }
            >
              <For each={visible()}>
                {(group) => (
                  <section id={group.id} class="faq-page__group" aria-labelledby={`${group.id}-title`}>
                    <h2 id={`${group.id}-title`}>{group.title}</h2>
                    <p class="faq-page__group-description">{group.description}</p>
                    <Accordion size="lg" class="faq-accordion">
                      <For each={group.items}>
                        {([question, answer]) => (
                          <AccordionItem title={question} open={Boolean(needle()) && total() <= 3}>
                            <p>{answer}</p>
                          </AccordionItem>
                        )}
                      </For>
                    </Accordion>
                  </section>
                )}
              </For>
            </Show>

            <Tile class="faq-page__help">
              <div>
                <h2>{props.labels.stillTitle}</h2>
                <p>{props.labels.stillText}</p>
                <p class="faq-page__links">
                  <For each={props.labels.links}>
                    {(link, index) => (
                      <span>{index() > 0 ? ' | ' : ''}<Link href={link.href}>{link.label}</Link></span>
                    )}
                  </For>
                </p>
              </div>
              <Button href={props.labels.supportHref} renderIcon={Chat}>{props.labels.contactSupport}</Button>
            </Tile>
          </Column>
        </Grid>
      </section>
    </>
  )
}
