import { Column, Grid } from '@/carbon'
import type { CatalogItem } from '@/lib/catalog'
import type { KmerLocale } from '@/lib/locales'
import { priceNoteCopy } from '@/lib/price-note-i18n'
import { liveFrom, lowestPrice } from '@/lib/starting-price'

/** Pages that say, next to the order button, what is shown, what is charged and what renews. */
const pages = new Set(['php-hosting', 'shared-hosting-directadmin'])

export function hasPriceNote(slug: string) {
  return pages.has(slug)
}

/** Plain text from the prices of the catalog. Shared Hosting has no discount for longer periods. */
export function PriceNote(props: { item: CatalogItem; locale: KmerLocale }) {
  const month = lowestPrice(props.item)
  if (month === null) return null
  const parts = priceNoteCopy(props.locale).text.split(/(\{month\}|\{year\})/)
  const amount = (times: number) => (
    <strong>
      <bdi dir="ltr" {...liveFrom(props.item, month)} data-kh-live-price={(month * times).toFixed(2)} data-kh-live-times={times === 1 ? undefined : times}>{`$${(month * times).toFixed(2)}`}</bdi>
    </strong>
  )
  return <p class="price-note">{parts.map((part) => (part === '{month}' ? amount(1) : part === '{year}' ? amount(12) : part))}</p>
}
