// Home page: one real screen per product, each tile leading to its page. Texts in lib/detail-content.ts.
import { For } from 'solid-js'
import type { KmerLocale } from '@/lib/locales'
import { Column, Grid } from '@/carbon'
import { localizedHref } from '@/components/localized-href'
import { ScreenShot } from '@/components/screen-shot'
import { detailCopy, detailLabels, tour } from '@/lib/detail-content'

export function ProductTour(props: { locale: KmerLocale }) {
  const { text } = detailCopy(props.locale)
  return (
    <section data-kh-zone="tour" class="section product-tour" aria-labelledby="tour-title">
      <Grid>
        <Column sm={4} md={8} lg={16}>
          <h2 id="tour-title" class="section__title">{text(tour.title)}</h2>
          <p class="section__subtitle">{text(tour.subtitle)}</p>
          <ul class="product-tour__grid" role="list">
            <For each={tour.tiles}>{(tile) => (
              <li>
                <a class="product-tour__tile" href={localizedHref(tile.href, props.locale)}>
                  <div class="product-tour__text">
                    <h3>{text(tile.title)}</h3>
                    <p>{text(tile.text)}</p>
                  </div>
                  <span class="product-tour__screen"><ScreenShot name={tile.shot} alt={text(detailLabels.screen).replace('{name}', text(tile.title))} /></span>
                </a>
              </li>
            )}</For>
          </ul>
        </Column>
      </Grid>
    </section>
  )
}
