// Promotional banner at the top of the page (island). The campaign comes from the admin console
// through the dashboard-site-campaigns function, so a new offer needs no code change. Same
// behaviour as components/promo-banner.tsx of the Next.js site.
import { Button, IconButton } from '@/carbon'
import { Checkmark, ChevronRight, Close, Copy } from '@/carbon/icons'
import { createEffect, createSignal, onCleanup, onMount, Show } from 'solid-js'
import { siteCampaigns } from '@/api'
import { CampaignCountdown } from '@/components/campaign-countdown'
import { bannerWords, campaignAction, campaignText } from '@/lib/campaign-text'

type Surface = 'dash' | 'website' | 'lxc'

export type SiteCampaign = {
  id: string
  label: string
  purpose: 'topup_bonus' | 'promo_code' | 'announcement'
  percent: number | null
  minTopupMicros: number | null
  promoCode: string | null
  message: { en: string; fr: string }
  actionLabel: { en: string | null; fr: string | null }
  translations?: Record<string, { message?: string; action?: string }>
  actionUrl: string | null
  startsAt: string
  endsAt: string
}

const DASH_URL = 'https://dash.kmerhosting.com/'
const HIDDEN_KEY = (id: string) => `kh-campaign-hidden:${id}`

/** Where the button goes when the campaign has no link of its own. */
function defaultLink(campaign: SiteCampaign, surface: Surface) {
  if (campaign.actionUrl) return campaign.actionUrl
  if (campaign.purpose === 'topup_bonus') {
    const minimum = campaign.minTopupMicros ? Math.ceil(campaign.minTopupMicros / 1_000_000) : 25
    return `${DASH_URL}?view=credit&checkout_amount=${minimum}`
  }
  // A promo code is typed at checkout. The website sends people to the dashboard to order; the
  // dashboard and the LXC platform have their own order pages, so there the banner only offers
  // to copy the code.
  if (campaign.purpose === 'promo_code') return surface === 'website' ? DASH_URL : null
  return null
}

export function PromoBanner(props: { locale: string; surface: Surface; onTopUp?: () => void }) {
  const [campaign, setCampaign] = createSignal<SiteCampaign | null>(null)
  const [scrolling, setScrolling] = createSignal(false)
  const [copied, setCopied] = createSignal(false)
  let node: HTMLDivElement | undefined
  let viewport: HTMLDivElement | undefined
  let text: HTMLSpanElement | undefined
  const locale = () => String(props.locale || 'en')
  const words = () => bannerWords(locale())

  onMount(() => {
    let cancelled = false
    siteCampaigns<SiteCampaign>(props.surface)
      .then((campaigns) => {
        if (cancelled) return
        const next = campaigns.find((item) => {
          if (Date.parse(item.endsAt) <= Date.now()) return false
          try { return localStorage.getItem(HIDDEN_KEY(item.id)) !== 'hidden' } catch { return true }
        })
        setCampaign(next || null)
      })
      .catch(() => { /* No banner when the campaigns cannot be loaded. */ })
    onCleanup(() => { cancelled = true })
  })

  // Push the fixed header and the page down by the banner height, and scroll the text only
  // when it is wider than the space left for it.
  createEffect(() => {
    const root = document.documentElement
    if (!campaign() || !node) {
      root.style.removeProperty('--kh-promo-offset')
      return
    }
    const element = node
    const update = () => {
      root.style.setProperty('--kh-promo-offset', `${element.offsetHeight}px`)
      if (viewport && text) setScrolling(text.scrollWidth > viewport.clientWidth + 1)
    }
    const observer = new ResizeObserver(update)
    observer.observe(element)
    // The countdown takes room from the text when it appears.
    if (viewport) observer.observe(viewport)
    onCleanup(() => {
      observer.disconnect()
      root.style.removeProperty('--kh-promo-offset')
    })
  })

  const hide = () => {
    const current = campaign()
    if (!current) return
    try { localStorage.setItem(HIDDEN_KEY(current.id), 'hidden') } catch { /* storage blocked */ }
    setCampaign(null)
  }
  const code = () => {
    const current = campaign()
    return current?.purpose === 'promo_code' ? current.promoCode : null
  }
  const copyCode = async () => {
    const value = code()
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch { /* Clipboard refused: the code stays readable in the text. */ }
  }

  return (
    <Show when={campaign()}>
      {(current) => {
        const label = () => <><strong>{current().label}</strong>: {campaignText(current(), locale())}</>
        const actionLabel = () => campaignAction(current(), locale())
        const topUpHere = () => current().purpose === 'topup_bonus' && !current().actionUrl && props.onTopUp
        const link = () => defaultLink(current(), props.surface)
        return (
          <div ref={node} data-kh-zone="site.banner" class="promo-banner" role="region" aria-label={current().label}>
            <div ref={viewport} class={scrolling() ? 'promo-banner__viewport is-scrolling' : 'promo-banner__viewport'}>
              <div class="promo-banner__track">
                <span ref={text} class="promo-banner__text">{label()}</span>
                <Show when={scrolling()}><span class="promo-banner__text" aria-hidden="true">{label()}</span></Show>
              </div>
            </div>
            <CampaignCountdown campaign={current()} locale={locale()} onEnd={() => setCampaign(null)} />
            <Show when={code()}>
              {(value) => (
                <Button size="sm" kind="ghost" data-kh-track="promo.copy" class="promo-banner__action" renderIcon={copied() ? Checkmark : Copy} aria-label={`${words().copy}: ${value()}`} onClick={() => void copyCode()}>
                  {copied() ? words().copied : words().copy}
                </Button>
              )}
            </Show>
            <Show when={topUpHere()} fallback={
              <Show when={link()}>
                <Button size="sm" kind="ghost" data-kh-track="promo.open" class="promo-banner__action" href={link()!} renderIcon={ChevronRight}>{actionLabel()}</Button>
              </Show>
            }>
              <Button size="sm" kind="ghost" data-kh-track="promo.top-up" class="promo-banner__action" renderIcon={ChevronRight} onClick={() => props.onTopUp?.()}>{actionLabel()}</Button>
            </Show>
            <span class="promo-banner__close">
              <IconButton data-kh-track="promo.close" size="sm" kind="ghost" label={`${words().close}: ${current().label}`} align="bottom-end" onClick={hide}>
                <Close size={16} />
              </IconButton>
            </span>
          </div>
        )
      }}
    </Show>
  )
}
