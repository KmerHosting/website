// A price card. With an order link the whole card is the link: it opens the order form for
// that plan (dashboard and LXC in a new tab, so the website stays open behind it).
import { Show, type JSX } from 'solid-js'
import { Tile } from '@/carbon'
import { ChevronRight } from '@/carbon/icons'
import type { OrderLink } from '@/lib/order-links'

export function PricingCard(props: { link: OrderLink | null; orderLabel: string; children: JSX.Element }) {
  return (
    <Show when={props.link} fallback={<Tile class="pricing-card">{props.children}</Tile>}>
      {(link) => (
        <a
          class="pricing-card-link"
          href={link().href}
          target={link().external ? '_blank' : undefined}
          rel={link().external ? 'noreferrer' : undefined}
        >
          <Tile class="pricing-card pricing-card--link">
            {props.children}
            <span class="pricing-card__order">{props.orderLabel}<ChevronRight size={16} aria-hidden="true" /></span>
          </Tile>
        </a>
      )}
    </Show>
  )
}
